'use strict';
(function () {
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-IN');
const f=$('inputs'), buttons=[...document.querySelectorAll('[data-decision]')];
let decision='late', band=-1;
const settings=()=>Object.fromEntries([...f.elements].map(x=>[x.id,+x.value]));
const copy={
 late:['Escalate deadline misses','Open the original intake history and verify evidence pauses before assigning the review. Preserve the first-opened timestamp.'],
 masked:['Audit desk transfers','Compare both timestamps and investigate routing resets before using disposition metrics. This is a subset of late cases, not an additional queue.'],
 near:['Review small margins','Audit handoff and evidence wait patterns to understand which resolved cases came closest to the limit, without treating these as actual misses.']
};
function draw(animate=false){
 const s=settings(),m=measure(rows,s);
 for(const k of Object.keys(copy))$('signal-'+k).textContent=fmt(m[k]);
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.decision===decision));
 $('decision-title').textContent=copy[decision][0];
 const rule={late:'Accountable time greater than '+s.deadline+' h',masked:'Late by original clock; '+s.deadline+' h or less from last route without pause credit',near:`${s.deadline-s.warning}–${s.deadline} accountable hours`};
 $('decision-evidence').textContent=m.cases?`${fmt(m[decision])} cases · ${rule[decision]}.`:'No matching case outcomes.';
 $('decision-action').textContent=m.cases?copy[decision][1]:'Change a scope filter to view historical outcomes.';
 if(animate){const n=$('inspector');n.classList.remove('pulse');requestAnimationFrame(()=>n.classList.add('pulse'))}
 if(band<0)$('bin-note').textContent='Choose an elapsed-time band to inspect.';
 else {
  const lo=24*band,hi=band===5?Infinity:lo+23;
  const relationship=lo>s.deadline?'entire band after deadline':hi<=s.deadline?'entire band at or before deadline':'band spans deadline';
  $('bin-note').textContent=`${fmt(m.bins[band])} cases · ${lo}${band===5?'+':'–'+hi} h · ${relationship}.`;
 }
 $('hist').querySelectorAll('[data-band]').forEach((n,i)=>n.setAttribute('aria-pressed',String(i===band)));
}
buttons.forEach(n=>n.addEventListener('click',()=>{decision=n.dataset.decision;draw(true)}));
$('hist').addEventListener('click',e=>{const n=e.target.closest('[data-band]');if(n){band=+n.dataset.band;draw();}});
f.addEventListener('change',()=>draw());
$('reset').addEventListener('click',()=>{decision='late';band=-1;draw()});
draw();
})();
