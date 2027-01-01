/* The Long Arc — a synthetic, open-account, annual agent-based economy.
 * No real estimates, no scripted employment trajectories. Independent keyed
 * randomness makes the initial population and draws comparable across runs.
 */
(function (root) {
  'use strict';
  const SECTORS = [
    { id: 'routine', label: 'Routine services', wage: 4.5, productivity: 8, aiShare: 0.85, demand: 0.36 },
    { id: 'knowledge', label: 'Knowledge work', wage: 6.1, productivity: 9, aiShare: 0.72, demand: 0.35 },
    { id: 'care', label: 'Care & physical services', wage: 4.8, productivity: 7.5, aiShare: 0.20, demand: 0.29 }
  ];
  const DEFAULTS = Object.freeze({
    population: 600, firms: 30, years: 25, seed: 42, growth: 0.16, leaseCost: 3.4,
    computeCap: 7, tax: 0.20, ownership: 0.85, retrainingDefault: 0,
    behavior: 'bounded', aiMode: 'substitute', demandExpansion: 0, trainingCost: 1.2, trainingFriction: 0.30,
    exportDemand: 2.3, spendRate: 0.30, dividendRate: 0.75
  });
  function config(input = {}) {
    const c = { ...DEFAULTS, ...input };
    const ranges = {
      population: [60, 3000], firms: [6, 120], years: [1, 40], seed: [0, 4294967295],
      growth: [0, 0.5], leaseCost: [0.1, 20], computeCap: [0, 100], tax: [0, 0.9],
      ownership: [0, 1], retrainingDefault: [0, 1], trainingCost: [0, 20],
      trainingFriction: [0, 1], demandExpansion: [0, 1], exportDemand: [0, 20], spendRate: [0, 1], dividendRate: [0, 1]
    };
    for (const [k, [lo, hi]] of Object.entries(ranges)) {
      if (!Number.isFinite(c[k]) || c[k] < lo || c[k] > hi) throw new RangeError('Invalid parameter: ' + k);
    }
    for (const k of ['population','firms','years','seed','computeCap','retrainingDefault']) {
      if (!Number.isInteger(c[k])) throw new RangeError(k + ' must be an integer');
    }
    if (!['bounded','rational'].includes(c.behavior)) throw new RangeError('Invalid behavior');
    if (!['substitute','assist'].includes(c.aiMode)) throw new RangeError('Invalid AI mechanism');
    return c;
  }
  const sum = xs => xs.reduce((a,b) => a+b, 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function rand(seed, ...keys) {
    let h = seed >>> 0;
    for (const key of keys) {
      h ^= (key + 0x9e3779b9) >>> 0;
      h = Math.imul(h ^ (h >>> 16), 0x21f0aaad);
      h = Math.imul(h ^ (h >>> 15), 0x735a2d97);
      h ^= h >>> 15;
    }
    return (h >>> 0) / 4294967296;
  }
  function quantile(xs, q) {
    const s = [...xs].sort((a,b)=>a-b);
    const i = (s.length-1)*q, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo] + (s[hi]-s[lo])*(i-lo);
  }
  function gini(xs) {
    const sorted = [...xs].sort((a,b)=>a-b), n=sorted.length, s=sum(sorted);
    return s > 0 ? sum(sorted.map((x,i)=>(2*(i+1)-n-1)*x))/(n*s) : 0;
  }
  function initialWorld(c) {
    const households = Array.from({length:c.population}, (_,id) => {
      const p=rand(c.seed,0,id,1), u=rand(c.seed,0,id,2);
      const sector = p < .37 ? 0 : p < .72 ? 1 : 2;
      return {id, sector, ability: .72+u*.56,
        cash: 3 + 20*Math.pow(rand(c.seed,0,id,3),2.1),
        owner: rand(c.seed,0,id,4) < .10,
        friction: rand(c.seed,0,id,5), job: -1, income:0,
        consumption:0, trained:0, trainingUntil:0, trainingTo:-1 };
    });
    const firmCounts = SECTORS.map((_,i)=>Array.from({length:c.firms},(_,id)=>id).filter(id=>id%3===i).length);
    const firms = Array.from({length:c.firms}, (_,id) => ({
      id, sector:id%3, cash: (c.population/c.firms) * (5+rand(c.seed,0,id,11)*3),
      efficiency: .88 + .24*rand(c.seed,0,id,12), aiUnits:0, workers:0, sold:0, output:0, profit:0,
      share:1/firmCounts[id%3]
    }));
    // Policy changes income ownership weights, not household identities/cash.
    const owners=households.filter(h=>h.owner);
    if (!owners.length) households[0].owner=true;
    return { households, firms };
  }
  const cashTotal = (h,f) => sum(h.map(x=>x.cash))+sum(f.map(x=>x.cash));
  const wageFor = (h,s) => SECTORS[s].wage * (h.sector===s ? .85+.15*h.ability : .85);
  const prodFor = (h,s,f) => SECTORS[s].productivity*h.ability*f.efficiency*(h.sector===s?1:.52);
  function snapshot(year,h,f,ledger,capacity) {
    const incomes=h.map(x=>x.income), wealth=h.map(x=>x.cash), workers=h.filter(x=>x.job>=0).length;
    return {year, output:sum(f.map(x=>x.output)), sales:sum(f.map(x=>x.sold)), employment:workers/h.length,
      medianIncome:quantile(incomes,.5), meanIncome:sum(incomes)/h.length, wealthGini:gini(wealth),
      incomeGini:gini(incomes), medianWealth:quantile(wealth,.5),
      lowCash:h.filter(x=>x.cash<2).length/h.length,
      aiUnits:sum(f.map(x=>x.aiUnits)), aiCapability:capacity,
      trained:sum(h.map(x=>x.trained)), cashTotal:cashTotal(h,f),
      consumption:sum(h.map(x=>x.consumption)), ledger};
  }
  function simulate(input={}) {
    const c=config(input), {households:h,firms:f}=initialWorld(c);
    const history=[], people=h.map(x=>({id:x.id,owner:x.owner,ability:x.ability,initialSector:x.sector,initialCash:x.cash,history:[]}));
    const nOwners=h.filter(x=>x.owner).length;
    let prevSectorWorkers=[0,0,0], prevSectorSales=[0,0,0];
    for(let y=1;y<=c.years;y++){
      const oldTotal=cashTotal(h,f), ledger={start:oldTotal,exports:0,compute:0,training:0,taxes:0,dividends:0,wages:0,consumption:0,imbalance:0};
      const cap=Math.min(18,2*Math.pow(1+c.growth,y-1));
      const targets=SECTORS.map((s,i)=>(Math.max(0, c.exportDemand*c.population*s.demand*(1+(c.computeCap>0?c.demandExpansion:0)*(cap/2-1)))));
      // Complete previously funded training; new training occupies this period.
      for(const a of h){
        if(a.trainingUntil===y){a.sector=a.trainingTo;a.trainingTo=-1;a.trainingUntil=0;a.trained++;}
        a.oldJob=a.job; a.job=-1; a.income=0; a.consumption=0; a.netWage=0; a.dividend=0; a.transfer=0;
        a.training=false;
      }
      // Rival models: rational expected wage/availability heuristic vs bounded
      // choice affected by enrollment default and individual friction.
      if(y>1){
        const opportunities=SECTORS.map((s,i)=> s.wage * clamp(prevSectorSales[i]/Math.max(1,prevSectorWorkers[i]*s.productivity),.3,1.6)
          * (1 - .50*(c.computeCap>0 && c.aiMode==='substitute' && c.leaseCost/cap < s.wage/s.productivity ? s.aiShare : 0)));
        for(const a of h){
          if(a.oldJob>=0 || a.cash < c.trainingCost+0.5) continue;
          let dest=a.sector;
          for(let i=0;i<3;i++) if(opportunities[i]>opportunities[dest]) dest=i;
          if(dest===a.sector) continue;
          const gain=opportunities[dest]-opportunities[a.sector];
          const utility=gain*3-c.trainingCost;
          const chance=c.behavior==='rational' ? (utility>0?1:0)
              : clamp(.12+.18*utility+.38*c.retrainingDefault-c.trainingFriction*a.friction,0,.92);
          if(rand(c.seed,y,a.id,31)<chance){
            a.cash-=c.trainingCost;ledger.training+=c.trainingCost;
            a.trainingUntil=y+1;a.trainingTo=dest;a.training=true;
          }
        }
      }
      // Demand commitments from starting cash after training; wage income this
      // period may only be spent next period (avoids an accounting circularity).
      const budgets=h.map(a=>Math.min(a.cash, a.cash*c.spendRate, 10 + 0.12*a.cash));
      const budget=sum(budgets);
      const demands=SECTORS.map((s,i)=>budget*s.demand+targets[i]);
      const sectorSold=[0,0,0], sectorWorkers=[0,0,0];
      const order=[...f].sort((a,b)=>rand(c.seed,y,a.id,40)-rand(c.seed,y,b.id,40)||a.id-b.id);
      for(const b of order){
        const s=SECTORS[b.sector], target=demands[b.sector]*b.share;
        b.output=0;b.aiUnits=0;b.workers=0;b.sold=0;b.profit=0;
        const startCash=b.cash;
        // Firms can use only cash on hand, reserving 10% as liquidity.
        let available=.90*b.cash;
        const estHumanCost=s.wage/(s.productivity*b.efficiency);
        const assistBoost=Math.min(1.5,cap/12);
        const useAI=c.aiMode==='substitute' ? c.leaseCost/cap < estHumanCost : c.leaseCost < 2*assistBoost*s.wage;
        if(useAI && target>0){
          b.aiUnits=c.aiMode==='substitute'
            ? Math.min(c.computeCap,Math.floor(target*s.aiShare/cap),Math.floor(available/c.leaseCost))
            : Math.min(c.computeCap,Math.floor(target*s.aiShare/(2*s.productivity*b.efficiency*(1+assistBoost))),
                Math.floor(available/(c.leaseCost+2*s.wage)));
          const compute=b.aiUnits*c.leaseCost;
          b.cash-=compute; available-=compute;ledger.compute+=compute;
          b.output=c.aiMode==='substitute'?b.aiUnits*cap:0;
        }
        // Greedy labor matching: within each role, rank by skill-adjusted
        // productivity per wage; a bounded continuity bonus favors incumbents.
        const candidates=h.filter(a=>a.job<0&&!a.training)
          .map(a=>({a,p:prodFor(a,b.sector,b),w:wageFor(a,b.sector)}))
          .sort((x,z)=>(z.p/z.w+(z.a.oldJob===b.id?.08:0))-(x.p/x.w+(x.a.oldJob===b.id?.08:0))||x.a.id-z.a.id);
        for(const {a,p:baseP,w} of candidates){
          const p=baseP*(c.aiMode==='assist' && b.workers<2*b.aiUnits ? 1+assistBoost : 1);
          // Last worker may overshoot; compare incremental potential sales vs cost.
          if(b.output >= target) break;
          if(w > available || Math.min(p,target-b.output) < w) continue;
          b.cash-=w;available-=w;b.output+=p;b.workers++;a.job=b.id;
          ledger.wages+=w; const tax=w*c.tax;
          ledger.taxes+=tax; a.cash+=w-tax; a.netWage=w-tax;a.income+=w-tax;
        }
        // Sales cannot exceed actual output or committed demand; unsold units
        // expire. External purchases are a declared open-economy cash inflow.
        b.sold=Math.min(b.output,target); sectorSold[b.sector]+=b.sold; sectorWorkers[b.sector]+=b.workers;
        const external=demands[b.sector]>0?b.sold*targets[b.sector]/demands[b.sector]:0;
        const domestic=b.sold-external;
        ledger.exports+=external; ledger.consumption+=domestic; b.cash+=b.sold;
        b.profit=b.cash-startCash;
        const ptax=Math.max(0,b.profit)*c.tax; ledger.taxes+=ptax;b.cash-=ptax;
        const div=Math.max(0,b.profit-ptax)*c.dividendRate;
        ledger.dividends+=div;b.cash-=div;
      }
      // Settlement: distribute the exact domestic bill proportionately to
      // precommitted budgets, profit dividends by declared ownership weights,
      // and all tax revenue equally. No hidden money creation.
      for(const a of h){
        const spent=budget>0?ledger.consumption*budgets[a.id]/budget:0;
        const div=ledger.dividends*((1-c.ownership)/h.length+(a.owner?c.ownership/nOwners:0));
        const transfer=ledger.taxes/h.length;
        a.cash += -spent+div+transfer;a.consumption=spent;a.dividend=div;a.transfer=transfer;
        a.income += div+transfer;
        people[a.id].history.push({year:y,cash:a.cash,income:a.income,consumption:spent,sector:a.sector,
          employed:a.job>=0,jobSector:a.job>=0?f[a.job].sector:null,training:a.training,trained:a.trained,
          wage:a.netWage,dividend:div,transfer});
      }
      ledger.end=cashTotal(h,f);
      ledger.imbalance=ledger.end-(ledger.start+ledger.exports-ledger.compute-ledger.training);
      if(Math.abs(ledger.imbalance)>1e-7*Math.max(1,ledger.start) || h.some(a=>a.cash < -1e-8) || f.some(b=>b.cash < -1e-8))
        throw Error('Cash ledger invariant failed in year '+y);
      history.push(snapshot(y,h,f,ledger,cap));
      prevSectorWorkers=sectorWorkers;prevSectorSales=sectorSold;
    }
    return {config:c,sectors:SECTORS,history,people};
  }
  function compare(input={},reference={},runs=8) {
    if(!Number.isInteger(runs)||runs<1||runs>30) throw new RangeError('Runs must be 1–30');
    const c=config(input);
    // The reference must have the same population, periods and seed.
    const r=config({...c,...reference,population:c.population,firms:c.firms,years:c.years,seed:c.seed});
    const metrics=['output','sales','employment','medianIncome','meanIncome','wealthGini','incomeGini','lowCash','aiUnits','trained'];
    const A=[], B=[];
    for(let i=0;i<runs;i++){
      const seed=(c.seed+i*9973)>>>0;
      A.push(simulate({...c,seed}));B.push(simulate({...r,seed}));
    }
    const aggregate=(results)=>Array.from({length:c.years},(_,i)=>{
      const point={year:i+1};for(const k of metrics){const vals=results.map(x=>x.history[i][k]);point[k]={median:quantile(vals,.5),low:quantile(vals,.1),high:quantile(vals,.9)};}return point;
    });
    const paired=Array.from({length:c.years},(_,i)=>{
      const point={year:i+1};for(const k of metrics){const vals=A.map((x,j)=>x.history[i][k]-B[j].history[i][k]);point[k]={median:quantile(vals,.5),low:quantile(vals,.1),high:quantile(vals,.9)};}return point;
    });
    return {scenario:aggregate(A),reference:aggregate(B),paired,exemplar:A[0],referenceExemplar:B[0],runs,
      seeds:A.map(a=>a.config.seed)};
  }
  const api={DEFAULTS,SECTORS,config,rand,initialWorld,simulate,compare,quantile,gini};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LongArc=api;
})(typeof globalThis!=='undefined'?globalThis:this);
