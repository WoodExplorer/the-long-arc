'use strict';
(function(){
const $=id=>document.getElementById(id), L=window.LongArc;
const LABELS={employment:'Employment',medianIncome:'Median disposable income',sales:'Realized sales',output:'Gross production',wealthGini:'Cash inequality (Gini)',incomeGini:'Income inequality (Gini)',lowCash:'Low cash share',aiUnits:'AI capacity leased',trained:'Completed retraining'};
const fmt=(value,key='')=>['employment','lowCash'].includes(key)?(100*value).toFixed(1)+'%':key.includes('Gini')?value.toFixed(3):['sales','output','aiUnits','trained'].includes(key)?Math.round(value).toLocaleString('en-US'):value.toFixed(2);
const delta=(a,b,k)=>['employment','lowCash'].includes(k)?((a-b)*100>=0?'+':'')+((a-b)*100).toFixed(1)+' pp':(a-b>=0?'+':'')+fmt(a-b,k);
let result=null,selectedPerson=0, busy=false,referenceLabel="Zero AI capability growth";
const NS='http://www.w3.org/2000/svg';
function sv(tag, attrs, text){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;}
function plot(el, a, b, options={}){
 el.replaceChildren();
 const left=64,right=666,top=22,bottom=252, width=right-left,height=bottom-top;
 const all=[...a,...b,...(options.low||[]),...(options.high||[])];
 const max=Math.max(...all,0.0001);
 const ceiling=options.fraction?1:max*1.08;
 const X=i=>left+(a.length>1?i/(a.length-1):.5)*width,Y=v=>bottom-v/ceiling*height;
 for(let j=0;j<=4;j++){const v=ceiling*j/4,y=Y(v);
 el.append(sv('line',{x1:left,x2:right,y1:y,y2:y,stroke:'#d9d9cf','stroke-width':'1'}));
 el.append(sv('text',{x:left-8,y:y+4,'text-anchor':'end',fill:'#5d665e','font-size':'11'},options.fraction?Math.round(v*100)+'%':ceiling<2?v.toFixed(2):Math.round(v).toLocaleString('en-US')));
 }
 for(const i of [...new Set([0,Math.round((a.length-1)/4),Math.round((a.length-1)/2),Math.round(3*(a.length-1)/4),a.length-1])])
 el.append(sv('text',{x:X(i),y:275,'text-anchor':'middle',fill:'#5d665e','font-size':'12'},'Y'+(i+1)));
 if(options.low&&options.high){
 const coords=options.high.map((v,i)=>X(i)+','+Y(v)).concat(options.low.map((v,i)=>X(i)+','+Y(v)).reverse()).join(' ');
 el.append(sv('polygon',{points:coords,fill:'#cfe7dd',opacity:'.8'}));
 }
 function line(vals,color,dashed){el.append(sv('polyline',{points:vals.map((v,i)=>X(i)+','+Y(v)).join(' '),stroke:color,fill:'none','stroke-width':3,'stroke-linejoin':'round','stroke-dasharray':dashed?'7 5':'none'}));el.append(sv('circle',{cx:X(vals.length-1),cy:Y(vals.at(-1)),r:4,fill:color}));}
 line(b,'#86857b',true);line(a,'#267c67',false);
}
function controls(){
 for(const id of ['growth','expansion','ownership','tax']){
 const input=$(id), output=$(id+'Value');const upd=()=>output.value=Math.round(Number(input.value)*100)+'%';input.addEventListener('input',upd);upd();
 }
 $('behavior').addEventListener('change',()=>{$('default').disabled=$('behavior').value==='rational';});
}
function readConfig(){return {seed:Number($('seed').value),growth:Number($('growth').value),aiMode:$('mechanism').value,demandExpansion:Number($('expansion').value),ownership:Number($('ownership').value),tax:Number($('tax').value),behavior:$('behavior').value,retrainingDefault:Number($('default').value)};}
function metricCards(){
 const A=result.scenario.at(-1),B=result.reference.at(-1),D=result.paired.at(-1);
 $('metrics').innerHTML=['employment','sales','medianIncome','wealthGini'].map(k=>'<article class="metric-card"><div class="label">'+LABELS[k]+' · Y'+A.year+'</div><strong class="value">'+fmt(A[k].median,k)+'</strong><div class="compare">Reference '+fmt(B[k].median,k)+' <span class="delta"> · '+delta(D[k].median,0,k)+' paired Δ'+'</span></div></article>').join('');
}
function drawMetric(){
 if(!result)return;
 const k=$('metric').value, a=result.scenario.map(d=>d[k].median), b=result.reference.map(d=>d[k].median),lo=result.scenario.map(d=>d[k].low),hi=result.scenario.map(d=>d[k].high);
 $('metricTitle').textContent=LABELS[k];
 plot($('chart'),a,b,{low:lo,high:hi,fraction:['employment','lowCash'].includes(k)});
 const unit=['sales','output'].includes(k)?' synthetic value units (price fixed at 1).':k.includes('Gini')?' on a scale from 0 (equal) to 1 (concentrated).':k==='lowCash'?' below 2 synthetic cash units.':k==='medianIncome'?' synthetic cash units per household per year.':k==='aiUnits'?' leased units.':k==='trained'?' cumulative completed retraining events.':' of simulated households employed.';
 const text='Year '+a.length+': paired median difference '+delta(result.paired.at(-1)[k].median,0,k)+'; selected median '+fmt(a.at(-1),k)+', reference '+fmt(b.at(-1),k)+'; selected seed range (10th–90th percentile) '+fmt(lo.at(-1),k)+'–'+fmt(hi.at(-1),k)+unit;
 $('chartSummary').textContent=text;$('chart').setAttribute('aria-label',LABELS[k]+'. '+text);
 $('yearTable').innerHTML='<thead><tr><th scope="col">Year</th><th scope="col">Selected median</th><th scope="col">Selected P10</th><th scope="col">Selected P90</th><th scope="col">Reference median</th><th scope="col">Paired median difference</th></tr></thead><tbody>'+a.map((v,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+[v,lo[i],hi[i],b[i]].map(z=>'<td>'+fmt(z,k)+'</td>').join('')+'<td>'+delta(result.paired[i][k].median,0,k)+'</td>'+'</tr>').join('')+'</tbody>';
}
function personStatus(x){return x.training?'Retraining':x.employed?'Working · '+L.SECTORS[x.jobSector].label:'Not employed';}
function drawPerson(){
 if(!result)return;
 const a=result.exemplar.people[selectedPerson],b=result.referenceExemplar.people[selectedPerson];
 $('personId').value=String(selectedPerson);
 $('personProfile').innerHTML='<strong>Household #'+a.id+'</strong> · Initial skill: '+L.SECTORS[a.initialSector].label+' · Initial cash: '+fmt(a.initialCash)+' units · '+(a.owner?'Part of the initial owner group':'Outside the initial owner group')+' · Seed '+result.exemplar.config.seed;
 function card(p,label){
 const last=p.history.at(-1), employed=p.history.filter(x=>x.employed).length,training=p.history.filter(x=>x.training).length;
 return '<article class="person-card"><div class="eyebrow">'+label+'</div><h3>'+personStatus(last)+'</h3><div class="stats"><span>Final cash<b>'+fmt(last.cash)+'</b></span><span>Final income<b>'+fmt(last.income)+'</b></span><span>Years working<b>'+employed+' / '+p.history.length+'</b></span><span>Training years<b>'+training+'</b></span></div><p>Last year: wages '+fmt(last.wage)+', dividends '+fmt(last.dividend)+', public transfer '+fmt(last.transfer)+', consumption '+fmt(last.consumption)+'. All values in synthetic units.</p></article>';
 }
 $('personSummary').innerHTML=card(a,'SELECTED WORLD')+card(b,referenceLabel.toUpperCase());
 plot($('personChart'),a.history.map(x=>x.cash),b.history.map(x=>x.cash),{});
 const summary='Year '+a.history.length+' cash: '+fmt(a.history.at(-1).cash)+' selected, '+fmt(b.history.at(-1).cash)+' reference. Same initial household and random seed.';
 $('personChartSummary').textContent=summary;$('personChart').setAttribute('aria-label',summary);
 $('personTable').innerHTML='<thead><tr><th scope="col">Year</th><th scope="col">Selected status</th><th scope="col">Selected income</th><th scope="col">Selected cash</th><th scope="col">Reference status</th><th scope="col">Reference income</th><th scope="col">Reference cash</th></tr></thead><tbody>'+a.history.map((x,i)=>{const y=b.history[i];return '<tr><th scope="row">'+x.year+'</th><td>'+personStatus(x)+'</td><td>'+fmt(x.income)+'</td><td>'+fmt(x.cash)+'</td><td>'+personStatus(y)+'</td><td>'+fmt(y.income)+'</td><td>'+fmt(y.cash)+'</td></tr>';}).join('')+'</tbody>';
}
function run(){
 if(busy)return;
 busy=true;$('configform').querySelector('button[type=submit]').disabled=true;$('download').disabled=true;
 $('status').textContent='Running matched-seed worlds on your device…';
 // Yield first so the status becomes visible before numerical work.
 setTimeout(()=>{
 try{
 const cfg=readConfig(),runs=Number($('runs').value);
 const forks={growth:[{growth:0},'Zero AI capability growth'],default:[{retrainingDefault:0},'Force training opt-in'],ownership:[{ownership:0},'Equal household profit shares'],mechanism:[{aiMode:cfg.aiMode==='assist'?'substitute':'assist'},'Alternative AI role'],expansion:[{demandExpansion:0},'No additional external demand']};
 const [ref,label]=forks[$('reference').value];referenceLabel=label;
 result=L.compare(cfg,ref,runs);$('referenceLegend').textContent=referenceLabel;
 selectedPerson=Math.floor(L.rand(cfg.seed,99,3)*result.exemplar.people.length);
 metricCards();drawMetric();drawPerson();
 const allLedger=[...result.exemplar.history,...result.referenceExemplar.history];
 const residual=Math.max(...allLedger.map(x=>Math.abs(x.ledger.imbalance)));
 $('status').textContent=runs+' matched seed pairs · '+result.exemplar.config.years+' years each · exemplar maximum cash-ledger error '+residual.toExponential(1)+' units';
 $('download').disabled=false;
 }catch(e){$('status').textContent='Experiment failed: '+e.message;console.error(e);}
 finally{busy=false;$('configform').querySelector('button[type=submit]').disabled=false;}
 },40);
}
controls();
$('configform').addEventListener('submit',e=>{e.preventDefault();run();});
$('resetSettings').addEventListener('click',()=>{$('configform').reset();for(const id of ['growth','expansion','ownership','tax'])$(id).dispatchEvent(new Event('input'));$('behavior').dispatchEvent(new Event('change'));run();});
$('metric').addEventListener('change',drawMetric);
$('randomPerson').addEventListener('click',()=>{if(!result)return;selectedPerson=(selectedPerson+1+Math.floor(Math.random()*(result.exemplar.people.length-1)))%result.exemplar.people.length;drawPerson();});
$('personId').addEventListener('change',()=>{if(!result)return;const value=Number($('personId').value); if(Number.isInteger(value)&&value>=0&&value<result.exemplar.people.length){selectedPerson=value;}drawPerson();});
$('download').addEventListener('click',()=>{
 if(!result)return;
 const data={modelVersion:'0.1.0',warning:'Synthetic, illustrative, uncalibrated. Not a forecast.',scenarioConfig:result.exemplar.config,referenceConfig:result.referenceExemplar.config,runSeeds:result.seeds,scenario:result.scenario,reference:result.reference,pairedDifferences:result.paired,exampleLedgers:result.exemplar.history.map(d=>d.ledger),referenceExampleLedgers:result.referenceExemplar.history.map(d=>d.ledger),selectedHousehold:result.exemplar.people[selectedPerson],referenceHousehold:result.referenceExemplar.people[selectedPerson]};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='long-arc-seed-'+result.exemplar.config.seed+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
run();
})();
