import React from 'react';
import {createRoot} from 'react-dom/client';
import {SankeyChart,SankeyNode,SankeyLink,SankeyTooltip} from '@/components/charts/sankey';
const palette=['#6fc1aa','#ffd537','#85a3ff','#f5847a'];
const nodes=[{name:'Reference: on time'},{name:'Reference: late'},{name:'Selected: on time'},{name:'Selected: late'}];
const endpoints=[[0,2],[0,3],[1,2],[1,3]];
const fmt=new Intl.NumberFormat('en-IN');
function color(_:unknown,i:number){return palette[i%palette.length];}
function Flow({values,reduced}:{values:number[],reduced:boolean}){
 const active=[...new Set(values.flatMap((v,i)=>v>0?endpoints[i]:[]))].sort();
 if(!active.length)return <p>No cases to compare in this scope.</p>;
 const links=values.flatMap((v,i)=>v>0?[{source:active.indexOf(endpoints[i][0]),target:active.indexOf(endpoints[i][1]),value:v,cohort:i}]:[]);
 return <SankeyChart data={{nodes:active.map(x=>nodes[x]),links}} margin={{top:9,left:10,right:10,bottom:9}} aspectRatio="2.4 / 1" nodePadding={13} nodeWidth={8} animationDuration={reduced?0:460}>
  <SankeyLink useGradient={false} strokeOpacity={0.74} getLinkColor={(link:any)=>palette[link.cohort]??palette[0]}/>
  <SankeyNode showLabels={false} showValueLabels={false} getNodeColor={(_,i)=>color(null,active[i])}/>
  <SankeyTooltip formatValue={v=>fmt.format(v)+' cases'} nodeContent={({node})=><span>{node.name}: {fmt.format(node.value??0)} cases</span>}/>
 </SankeyChart>;
}
const mount=document.querySelector<HTMLElement>('#policy-ribbon');
if(mount){
 const source=mount.closest('figure')!;
 const target=document.querySelector<HTMLElement>('#transitions')!;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const attach=()=>{
  const root=createRoot(mount);
  const update=()=>{
   const values=[...target.querySelectorAll('meter')].map(m=>m.value);
   if(values.length===4)root.render(<Flow values={values} reduced={reduced.matches}/>);
  };
  new MutationObserver(update).observe(target,{childList:true,subtree:true});
  reduced.addEventListener('change',update);
  source.classList.add('has-ribbon');
  update();
 };
 if('IntersectionObserver' in window){const o=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){o.disconnect();attach();}},{rootMargin:'200px'});o.observe(target);}else attach();
}
