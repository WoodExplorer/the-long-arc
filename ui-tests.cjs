// Minimal DOM boundary integration test; not a substitute for rendering in a real browser.
'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const M=require('./model.js');
test('browser entry scripts run, render data, update controls, and build experiment export',()=>{
 const html=fs.readFileSync(__dirname+'/index.html','utf8'),app=fs.readFileSync(__dirname+'/app.js','utf8');
 // A new Pages HTML release must not load an old cached script or stylesheet.
 const releaseVersion='0.1.1';
 for(const asset of ['model.js','app.js','style.css'])assert.ok(html.includes(asset+'?v='+releaseVersion),'Versioned asset '+asset);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);const elements={};
 class Node {
  constructor(){this.events={};this.children=[];this.attributes={};this.value='';this.checked=false;this.disabled=false;this.innerHTML='';this.textContent='';}
  addEventListener(k,v){this.events[k]=v;}
  dispatchEvent(e){if(this.events[e.type])this.events[e.type](e);}
  querySelector(){return submit;}
  reset(){for(const [id,v] of Object.entries(defaults))elements[id].value=v;}
  replaceChildren(){this.children=[];}
  append(...xs){this.children.push(...xs);}
  setAttribute(k,v){this.attributes[k]=v;}
  click(){if(this.events.click)this.events.click({});}
 }
 const submit=new Node(),defaults={growth:'.16',expansion:'0',ownership:'.85',tax:'.20',mechanism:'substitute',behavior:'bounded',default:'0',reference:'growth',seed:'42',runs:'4',metric:'employment',personId:'0'};
 for(const id of ids)elements[id]=new Node();
 for(const [k,v] of Object.entries(defaults))elements[k].value=v;
 // HTMLFormElement exposes named controls as own properties. A form control
 // named/id'd "reset" shadows form.reset() in real browsers.
 if(elements.reset)elements.configform.reset=elements.reset;
 let exported=null;
 const ctx={window:{LongArc:M},document:{getElementById:id=>{assert.ok(elements[id],id);return elements[id];},createElementNS:()=>new Node(),createElement:()=>new Node()},Event:class{constructor(type){this.type=type;}},setTimeout:fn=>fn(),console,Blob:class{constructor(xs){exported=JSON.parse(xs[0]);}},URL:{createObjectURL:()=>'/test',revokeObjectURL:()=>{}}};
 vm.runInNewContext(app,ctx);
 assert.match(elements.status.textContent,/4 matched seed pairs/);
 assert.equal((elements.metrics.innerHTML.match(/class="metric-card"/g)||[]).length,4);
 assert.equal((elements.personSummary.innerHTML.match(/class="person-card"/g)||[]).length,2);
 assert.ok(elements.chart.children.length>8);
 assert.match(elements.yearTable.innerHTML,/Paired median difference/);
 elements.metric.value='sales';elements.metric.dispatchEvent({type:'change'});assert.equal(elements.metricTitle.textContent,'Realized sales');
 elements.personId.value='17';elements.personId.dispatchEvent({type:'change'});assert.match(elements.personProfile.innerHTML,/#17/);
 elements.reference.value='ownership';elements.configform.dispatchEvent({type:'submit',preventDefault(){}});
 assert.equal(elements.referenceLegend.textContent,'Equal household profit shares');
 assert.match(elements.status.textContent,/matched seed pairs/);
 elements.download.click();
 assert.equal(exported.referenceConfig.ownership,0);assert.equal(exported.scenarioConfig.ownership,.85);
 assert.equal(exported.runSeeds.length,4);assert.equal(exported.pairedDifferences.length,25);
 // Regression: after a policy fork and changed controls, reset must actually
 // restore defaults, rerun, and export the zero-growth reference.
 elements.growth.value='.28';elements.ownership.value='.2';
 const resetId=html.match(/<button[^>]+id="([^"]+)"[^>]*>Reset illustrative settings<\/button>/)[1];
 elements[resetId].click();
 assert.equal(elements.reference.value,'growth');assert.equal(elements.growth.value,'.16');
 assert.equal(elements.ownership.value,'.85');
 assert.equal(elements.referenceLegend.textContent,'Zero AI capability growth');
 elements.download.click();assert.equal(exported.referenceConfig.growth,0);
 assert.equal(exported.scenarioConfig.growth,.16);assert.equal(exported.scenarioConfig.ownership,.85);
});
