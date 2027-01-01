'use strict';
// Independent verification of the engine; run: node review-tests.cjs
// This suite checks implementation invariants, not empirical validity.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const modelPath = require.resolve('./model.js');
const m = require(modelPath);
const hash = crypto.createHash('sha256').update(fs.readFileSync(modelPath)).digest('hex');
console.log('Reviewed model.js SHA-256:', hash);
let maxError = 0, runs = 0, minCash = Infinity, years = 0;
const groups = [
  {population:60,firms:120,years:40,leaseCost:.1,computeCap:100,trainingCost:0,demandExpansion:1,tax:.9,growth:.5},
  {population:75,firms:6,years:40,leaseCost:20,computeCap:100,trainingCost:20,exportDemand:20,spendRate:1,growth:.5},
  {population:90,firms:12,years:20,exportDemand:0,spendRate:0,trainingCost:0,tax:0,dividendRate:0},
  {population:90,firms:12,years:20,leaseCost:.1,tax:.9,ownership:1,trainingCost:0,retrainingDefault:1,growth:.5},
  {population:90,firms:12,years:20,leaseCost:20,computeCap:0,tax:0,ownership:0,growth:0}
];
for (let seed=0; seed<8; seed++) for (const g of groups) for (const aiMode of ['substitute','assist']) {
  const c = {seed,aiMode,behavior:seed%2?'bounded':'rational',...g};
  const result = m.simulate(c);
  assert.deepEqual(result,m.simulate(c));
  for (let i=0;i<result.history.length;i++) {
    const h=result.history[i], p=result.people.map(p=>p.history[i]);
    maxError=Math.max(maxError,Math.abs(h.ledger.imbalance));
    minCash=Math.min(minCash,...p.map(a=>a.cash));
    assert.equal(h.employment,p.filter(a=>a.employed).length/p.length);
    assert(h.sales<=h.output+1e-8);
    assert(h.employment>=0&&h.employment<=1);
    assert(h.wealthGini>=-1e-8&&h.wealthGini<=1+1e-8);
    assert(Math.abs(h.ledger.consumption-p.reduce((a,b)=>a+b.consumption,0))<1e-7);
    assert(Math.abs(h.ledger.taxes-p.reduce((a,b)=>a+b.transfer,0))<1e-7);
    assert(Math.abs(h.ledger.dividends-p.reduce((a,b)=>a+b.dividend,0))<1e-7);
    assert(Math.abs(h.medianIncome-m.quantile(p.map(a=>a.income),.5))<1e-8);
    assert(h.aiUnits<=(c.computeCap??m.DEFAULTS.computeCap)*c.firms);
    for (const a of p) {
      assert(a.cash>=-1e-8);
      assert(!a.training||!a.employed);
      assert(Math.abs(a.income-a.wage-a.dividend-a.transfer)<1e-8);
    }
    if (c.computeCap===0) assert.equal(h.aiUnits,0);
    if (c.tax===0) assert.equal(h.ledger.taxes,0);
    years++;
  }
  runs++;
}
console.log('Independent extreme sweep:',runs,'scenarios,',years,'scenario-years (each scenario replayed).');
console.log('Maximum absolute cash-ledger discrepancy:',maxError,'minimum household cash:',minCash);

const c={population:90,firms:12,years:10,computeCap:0,seed:42};
const a=m.simulate({...c,leaseCost:.1,growth:.5,demandExpansion:1});
const b=m.simulate({...c,leaseCost:20,growth:0,demandExpansion:0});
assert.deepEqual(a.people,b.people,'No-AI counterfactual must preserve household histories when AI params change');
console.log('No-AI disabled counterfactual: pass');

const k=m.compare({population:60,firms:6,years:4},{},3);
assert.deepEqual(k.scenario,k.reference);
assert.deepEqual(k.exemplar.people,k.referenceExemplar.people);
console.log('Identical scenario/reference comparison: pass');

// Recompute a nontrivial matched-seed experiment independently of compare().
const selected={population:90,firms:12,years:12,seed:173,growth:.32,leaseCost:.5,
  ownership:.85,aiMode:'substitute',behavior:'bounded',retrainingDefault:1,demandExpansion:.35};
const override={growth:0,ownership:0,aiMode:'assist',retrainingDefault:0,demandExpansion:0};
const nPairs=7;
const compared=m.compare(selected,{...override,population:60,firms:6,years:3,seed:999},nPairs);
// Treatment and reference must differ only on intended mechanism overrides;
// attempting to override shared sample shape or seed must have no effect.
assert.deepEqual(compared.exemplar.config,m.config(selected));
assert.deepEqual(compared.referenceExemplar.config,m.config({...selected,...override}));
assert.equal(compared.exemplar.people.length,compared.referenceExemplar.people.length);
const initialIdentity = p=>({id:p.id,owner:p.owner,ability:p.ability,initialSector:p.initialSector,initialCash:p.initialCash});
assert.deepEqual(compared.exemplar.people.map(initialIdentity),compared.referenceExemplar.people.map(initialIdentity));
const independentPercentile=(values,q)=>{
  const ordered=[...values].sort((a,b)=>a-b);
  const i=q*(ordered.length-1), lower=Math.floor(i), t=i-lower;
  return ordered[lower]*(1-t)+ordered[Math.ceil(i)]*t;
};
const checkClose=(actual,expected)=>assert(Math.abs(actual-expected)<=1e-10*Math.max(1,Math.abs(expected)),
  'Expected '+expected+', actual '+actual);
const treatmentRuns=compared.seeds.map(seed=>m.simulate({...selected,seed}));
const referenceRuns=compared.seeds.map(seed=>m.simulate({...selected,...override,seed}));
assert.deepEqual(compared.seeds,Array.from({length:nPairs},(_,i)=>(selected.seed+i*9973)>>>0));
const reversed=m.compare({...selected,...override},selected,nPairs);
assert.deepEqual(k.paired,k.scenario.map(row=>Object.fromEntries(Object.keys(row).map(key=>
  [key,key==='year'?row.year:{median:0,low:0,high:0}]))));
let changed=0, pairedChecks=0;
for(let year=0;year<selected.years;year++) {
  for(const key of Object.keys(compared.paired[year]).filter(s=>s!=='year')){
    const vals=treatmentRuns.map((a,i)=>a.history[year][key]-referenceRuns[i].history[year][key]);
    const diff=compared.paired[year][key], rev=reversed.paired[year][key];
    for(const [label,q] of [['low',.1],['median',.5],['high',.9]]){
      checkClose(diff[label],independentPercentile(vals,q));
      pairedChecks++;
    }
    checkClose(diff.median,-rev.median);
    checkClose(diff.high,-rev.low);
    checkClose(diff.low,-rev.high);
    if(Math.abs(diff.median)>1e-9) changed++;
  }
}
assert(changed>0,'A nontrivial treatment must exercise nonzero paired differences');
console.log('Paired effects: independently recomputed',pairedChecks,'percentiles; exact shared sample/seed, zero identical effects and swapped-arm signs pass.');
