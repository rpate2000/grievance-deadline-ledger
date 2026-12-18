'use strict';
function audit(rows,s){
 const out=[0,0,0,0], matrix=Array.from({length:3},()=>Array.from({length:3},()=>({n:0,late:0,masked:0,added:0,cleared:0})));
 for(const [r,k,w,e,age,pause,route,n] of rows){
  if((s.region>=0&&r!==s.region)||(s.kind>=0&&k!==s.kind)||(s.window>=0&&w!==s.window))continue;
  const base=age-e*Math.min(pause,24)>72, late=age-e*Math.min(pause,s.cap)>s.deadline;
  out[Number(base)*2+Number(late)]+=n;
  const cell=matrix[r][k];cell.n+=n;
  if(late)cell.late+=n;
  if(late&&age-route<=s.deadline)cell.masked+=n;
  if(!base&&late)cell.added+=n;
  if(base&&!late)cell.cleared+=n;
 }
 return {out,matrix};
}
if(typeof module!=='undefined')module.exports={audit};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id), f=$('inputs'), fmt=n=>n.toLocaleString('en-IN');
 const regions=['West','North','South'], kinds=['Card servicing','Account access','Charges'];
 const scenarios=['On time in both','Newly marked late','No longer marked late','Late in both'];
 let cell=null;
 function draw(){
  const s=Object.fromEntries([...f.elements].map(n=>[n.id,+n.value]));
  const {out,matrix}=audit(rows,s), total=out.reduce((a,b)=>a+b,0);
  $('transitions').innerHTML=out.map((v,i)=>'<li><span>'+scenarios[i]+'</span><meter min="0" max="'+Math.max(1,total)+'" value="'+v+'" aria-label="'+scenarios[i]+'"></meter><strong>'+fmt(v)+'</strong></li>').join('');
  $('compare-answer').textContent=total?fmt(out[1])+' newly late, '+fmt(out[2])+' cleared versus the fixed reference. Same '+fmt(total)+' cases on both sides.':'No matching cases.';
  $('cohorts').innerHTML=regions.map((r,i)=>'<tr><th scope="row">'+r+'</th>'+kinds.map((k,j)=>{const m=matrix[i][j],active=cell?.[0]===i&&cell?.[1]===j;return '<td><button type="button" data-cohort="'+i+','+j+'" aria-pressed="'+!!active+'" '+(!m.n?'disabled':'')+' aria-label="'+r+' / '+k+': '+fmt(m.late)+' late of '+fmt(m.n)+'"><b>'+fmt(m.late)+'</b><span>/ '+fmt(m.n)+'</span></button></td>';}).join('')+'</tr>').join('');
  if(cell){const [i,j]=cell,m=matrix[i][j];if(m.n){$('cohort-note').textContent=regions[i]+' / '+kinds[j]+': '+fmt(m.late)+' late ('+(100*m.late/m.n).toFixed(1)+'%), '+fmt(m.masked)+' masked by a route reset, '+fmt(m.added)+' newly late and '+fmt(m.cleared)+' cleared vs. reference.';return;}cell=null;}
  $('cohort-note').textContent=total?'Select a cohort for its exact late rate and routing evidence.':'No cohorts match the selected filters.';
 }
 $('cohorts').addEventListener('click',e=>{const b=e.target.closest('[data-cohort]');if(!b)return;cell=b.dataset.cohort.split(',').map(Number);draw();$('cohorts').querySelector('[data-cohort="'+cell.join(',')+'"]').focus();});
 f.addEventListener('change',draw);$('reset').addEventListener('click',()=>{cell=null;draw();});draw();
}
