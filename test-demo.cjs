const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'),{measure,csv}=require('./docs/app');
const rows=vm.runInNewContext(fs.readFileSync('docs/rows.js','utf8')+';rows');
const base={region:-1,kind:-1,window:-1,deadline:72,cap:24,warning:12};
const m=measure(rows,base);
assert.equal(m.cases,12000);assert.equal(m.late,7555);assert.equal(m.masked,2523);
assert.match(csv(m),/late,7555/);assert.equal(m.bins.reduce((a,b)=>a+b),m.cases);
for(const r of [-1,0,1,2])for(const k of [-1,0,1,2])for(const w of [-1,0,1,2])for(const d of [48,72,96,120])for(const c of [0,12,24,36,48]){
 const x=measure(rows,{...base,region:r,kind:k,window:w,deadline:d,cap:c});
 assert.equal(x.bins.reduce((a,b)=>a+b),x.cases);assert.ok(x.late+x.near<=x.cases && x.masked<=x.late);assert.match(csv(x),new RegExp('late,'+x.late+'\\n'));
}
console.log('Verified baseline and 1,280 combined scenarios, distributions and CSV.');
// App-entry smoke test using a minimal event/DOM fixture, not a browser substitute.
const controls=Object.entries(base).map(([id,value])=>({id,value,labels:[{firstChild:{textContent:id}}]}));
const byId=Object.fromEntries(controls.map(c=>[c.id,c]));
const dom={inputs:{elements:controls,addEventListener:(event,fn)=>dom.change=fn,reset:()=>controls.forEach(c=>c.value=base[c.id])},delta:{},kpis:{},hist:{},reset:{},download:{}};
vm.runInNewContext(fs.readFileSync('docs/app.js','utf8'),{rows,document:{getElementById:id=>dom[id]}});
assert.match(dom.delta.textContent,/Baseline/);assert.match(dom.kpis.innerHTML,/7,555/);
byId.deadline.value=48;dom.change({target:byId.deadline});assert.match(dom.delta.textContent,/scenario policy/);
const old=dom.kpis.innerHTML;
byId.region.value=0;dom.change({target:byId.region});assert.match(dom.delta.textContent,/different cohorts/);assert.notEqual(dom.kpis.innerHTML,old);
dom.reset.onclick();assert.match(dom.delta.textContent,/Baseline/);assert.match(dom.kpis.innerHTML,/7,555/);
console.log('App-entry event/change/reset smoke test passed.');
