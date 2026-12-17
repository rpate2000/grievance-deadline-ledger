'use strict';
function measure(rows,s){
  const out={cases:0,late:0,near:0,masked:0,bins:[0,0,0,0,0,0]};
  for(const [r,k,w,e,age,pause,route,n] of rows){
    if((s.region>=0&&r!==s.region)||(s.kind>=0&&k!==s.kind)||(s.window>=0&&w!==s.window))continue;
    const deduction=e*Math.min(pause,s.cap), accountable=age-deduction;
    // Clock restart counterfactual: eligible pause only from routing until evidence arrives.
    // Avoid crediting any pause on restart: conservative underestimate of masked breaches.
    out.cases+=n;
    if(accountable>s.deadline){out.late+=n;if(age-route<=s.deadline)out.masked+=n;}
    else if(accountable>=s.deadline-s.warning)out.near+=n;
    out.bins[Math.min(5,Math.floor(accountable/24))]+=n;
  }
  return out;
}
const names={cases:'Cases in scope',late:'Late',near:'Near due (on time)',masked:'Masked by route reset'};
function csv(m){
  return 'metric,cases\n'+Object.keys(names).map(k=>k+','+m[k]).concat(m.bins.map((n,i)=>'elapsed_'+(i*24)+'_'+(i===5?'more':i*24+23)+','+n)).join('\n')+'\n';
}
if(typeof module!=='undefined')module.exports={measure,csv};
if(typeof document!=='undefined'){
  const $=id=>document.getElementById(id), f=$('inputs'), fmt=v=>v.toLocaleString('en-IN');
  const settings=()=>Object.fromEntries([...f.elements].map(x=>[x.id,+x.value]));
  const keys=Object.keys(names);
  let previous=null, last=null;
  const render=(label='',type='')=>{
    const m=measure(rows,settings());
    $('kpis').innerHTML=keys.map(k=>'<div><dt>'+names[k]+'</dt><dd data-k="'+k+'">'+fmt(m[k])+'</dd></div>').join('');
    $('hist').innerHTML=m.bins.map((n,i)=>'<button type="button" class="bar" data-band="'+i+'" aria-pressed="false"><span>'+(i===5?'120+':24*i+'–'+(24*i+23))+' h</span><span class="rail" aria-hidden="true"><i style="width:'+100*n/Math.max(1,...m.bins)+'%"></i></span><b>'+fmt(n)+'</b></button>').join('');
    $('delta').textContent=m.cases===0?'No matching cases. Rates unavailable; loosen a scope filter.':!previous?'Baseline: all cases, 72 h deadline, eligible evidence pause capped at 24 h, and 12 h review window. '+fmt(m.late)+' late; '+fmt(m.masked)+' masked under a clock reset.':label+' ('+type+'). '+keys.map(k=>names[k]+': '+fmt(previous[k])+' → '+fmt(m[k])+' cases ('+(m[k]===previous[k]?'unchanged':(m[k]>previous[k]?'+':'')+fmt(m[k]-previous[k]))+').').join(' ');
    previous=m;last=m;
  };
  f.addEventListener('change',e=>render(e.target.labels[0].firstChild.textContent,['region','kind','window'].includes(e.target.id)?'scope; counts compare different cohorts':'scenario policy'));
  $('reset').onclick=()=>{f.reset();previous=null;render();};
  $('download').onclick=()=>{const a=document.createElement('a');const u=URL.createObjectURL(new Blob([csv(last)],{type:'text/csv'}));a.href=u;a.download='grievance-disposition.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};
  render();
}
