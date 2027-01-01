'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), M=require('./model.js');
const fast={population:120,firms:12,years:20};
const economic=x=>({history:x.history.map(({aiCapability,...r})=>r),people:x.people});
test('deterministic repeatability and paired initial identity',()=>{
 const a=M.simulate(fast),b=M.simulate(fast),c=M.simulate({...fast,growth:.3,ownership:0});
 assert.deepEqual(a,b);
 const initial=x=>x.people.map(({history,...p})=>p);
 assert.deepEqual(initial(a),initial(c));
});
test('cash ledger, nonnegative balances, finite metrics and bounded employment',()=>{
 for(const scenario of [{},{growth:0},{aiMode:'assist',demandExpansion:.25},{retrainingDefault:1,tax:.7},{computeCap:0}]){
 const a=M.simulate({...fast,...scenario});
 for(const h of a.history){
 assert.ok(Math.abs(h.ledger.imbalance)<1e-7);
 assert.ok(h.employment>=0&&h.employment<=1);
 assert.ok(h.wealthGini>=0&&h.wealthGini<=1);
 assert.ok(h.incomeGini>=0&&h.incomeGini<=1);
 assert.ok(h.sales<=h.output+1e-8);
 assert.ok(h.aiUnits<=a.config.computeCap*a.config.firms);
 assert.ok(h.ledger.compute>=0&&h.ledger.exports>=0&&h.ledger.training>=0);
 for(const v of Object.values(h).filter(v=>typeof v==='number'))assert.ok(Number.isFinite(v));
 }
 for(const p of a.people) for(const h of p.history) {
 assert.ok(h.cash>=-1e-8&&h.income>=0);
 assert.ok(!h.training||!h.employed);
 assert.ok(Math.abs(h.income-h.wage-h.dividend-h.transfer)<1e-8);
 }
 }
});
test('no AI compute: different capability, lease cost and mode cannot alter economy',()=>{
 const a=M.simulate({...fast,computeCap:0,growth:0,leaseCost:3.4});
 const b=M.simulate({...fast,computeCap:0,growth:.32,leaseCost:.5,aiMode:'assist',demandExpansion:.35});
 assert.deepEqual(economic(a),economic(b));
});
test('rational retraining ignores enrollment default',()=>{
 const a=M.simulate({...fast,behavior:'rational',retrainingDefault:0});
 const b=M.simulate({...fast,behavior:'rational',retrainingDefault:1});
 assert.deepEqual(economic(a),economic(b));
});
test('bounded default can affect actions without directly scripting outcome',()=>{
 const a=M.simulate({...fast,retrainingDefault:0});
 const b=M.simulate({...fast,retrainingDefault:1});
 assert.notDeepEqual(a.people.map(p=>p.history.map(x=>x.training)),b.people.map(p=>p.history.map(x=>x.training)));
});
test('high capability can produce adoption and a different employment trajectory',()=>{
 const a=M.simulate({...fast,growth:0}),b=M.simulate({...fast,growth:.32});
 assert.equal(a.history.at(-1).aiUnits,0);assert.ok(b.history.at(-1).aiUnits>0);
 assert.notDeepEqual(a.history.map(h=>h.employment),b.history.map(h=>h.employment));
});
test('identical paired scenarios have identical ensemble medians and trajectories',()=>{
 const r=M.compare(fast,{},3);
 assert.deepEqual(r.scenario,r.reference);
 assert.equal(r.seeds.length,3);
 assert.deepEqual(r.exemplar,r.referenceExemplar);
});
test('invalid inputs rejected',()=>{assert.throws(()=>M.simulate({growth:-1}));assert.throws(()=>M.compare({}, {},0));assert.throws(()=>M.simulate({aiMode:'invalid'}));});
