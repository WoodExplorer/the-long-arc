'use strict';
// Reproduce the paired end-year experiment table with: node experiments.js
const M=require('./model.js');
const scenarios={
  zeroGrowth:{growth:0},
  substitution:{},
  assistance:{aiMode:'assist'},
  assistanceExpansion:{aiMode:'assist',demandExpansion:.18},
  defaultOut:{retrainingDefault:1},
  sharedOwnership:{ownership:0},
  rationalIn:{behavior:'rational'},
  rationalOut:{behavior:'rational',retrainingDefault:1}
};
const pairs=[
 ['substitution','zeroGrowth'],
 ['assistance','zeroGrowth'],
 ['assistanceExpansion','zeroGrowth'],
 ['assistanceExpansion','assistance'],
 ['defaultOut','substitution'],
 ['sharedOwnership','substitution'],
 ['rationalOut','rationalIn']
];
const runs=30, metrics=['employment','sales','medianIncome','wealthGini','trained'];
const all={};let maxError=0;
for(const [name,cfg] of Object.entries(scenarios)){
 all[name]=[];
 for(let i=0;i<runs;i++){
   const out=M.simulate({...cfg,seed:42+9973*i});
   maxError=Math.max(maxError,...out.history.map(h=>Math.abs(h.ledger.imbalance)));
   all[name].push(out.history.at(-1));
 }
}
const fmt=(x,k)=> (k==='employment'?x*100:x).toFixed(k==='wealthGini'?3:1);
console.log('# First experimental results\n\n> **Synthetic, illustrative and uncalibrated. Not a forecast.**\n\n600 households, 30 firms, 25 years, 30 matched random seeds (42 + 9973i; i=0…29). Default parameters are from model.js. Each cell is the median of the paired difference (first minus second), followed by its 10th–90th percentile across those same seeds. This range describes simulation variation only; it is not a confidence interval for real-world impact. Employment changes are in percentage points; sales and income in synthetic cash units; Gini on 0–1 scale; retraining is cumulative completed events.\n\n| Selected – reference | Employment Δ (pp) | Realized sales Δ | Median income Δ | Cash Gini Δ | Completed training Δ |\n|---|---:|---:|---:|---:|---:|');
for(const [a,b] of pairs){
 const row=metrics.map(k=>{const xs=all[a].map((x,i)=>x[k]-all[b][i][k]);return [M.quantile(xs,.5),M.quantile(xs,.1),M.quantile(xs,.9)].map(v=>fmt(v,k)).join('/');});
 console.log('| '+a+' – '+b+' | '+row.join(' | ')+' |');
}
console.log('\nMax absolute cash-ledger residual across all scenario-runs and years: '+maxError.toExponential(4)+' synthetic units.');
console.log('\nScenario design: zeroGrowth changes growth from 0.16 to 0 (does not disable AI); substitution uses defaults; assistance changes AI role to human augmentation; assistanceExpansion also sets exogenous demandExpansion to 0.18; defaultOut sets bounded-choice enrollment to opt-out; sharedOwnership sets concentrated payout share to zero; rationalIn uses rational rule and opt-in; rationalOut differs only by opt-out.');
console.log('\nDemand expansion is not discovered by the model; it is an explicit alternative hypothetical demand response. Conditional outcomes must not be generalized without empirical calibration, sensitivity analysis, and omitted-mechanism studies. Fixed prices, fixed role wages, exogenous export demand and cash constraints substantially shape the results.');
