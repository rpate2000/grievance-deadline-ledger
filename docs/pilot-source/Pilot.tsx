import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import CountUp from './CountUp';
import ScrollIndex from '@/components/kokonutui/scroll-index';
import {Button} from '@/components/ui/button';
import Lenis from '../vendor/package/dist/lenis.mjs';
import './shared-ribbon';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=(n:number)=>n.toLocaleString('en-IN');
type Gsap={ticker:{add:(f:(t:number)=>void)=>void;remove:(f:(t:number)=>void)=>void};fromTo:(a:HTMLElement,b:any,c:any)=>unknown};
const getGsap=()=>(window as Window & {gsap?:Gsap}).gsap;
function Pilot(){
 const [data,setData]=useState({total:12000,added:0,removed:0,deadline:72});
 const [last,setLast]=useState(0);
 const [reduce,setReduce]=useState(reduced.matches);
 const note=useRef<HTMLElement|null>(null);
 const cleanup=useRef<()=>void>(()=>{});
 const previous=useRef(0);
 useEffect(()=>{
  const dest=document.querySelector('#transitions')!;
  const update=()=>{const x=[...dest.querySelectorAll('meter')].map(m=>m.value); if(x.length===4)setData({total:x.reduce((a,b)=>a+b,0),added:x[1],removed:x[2],deadline:Number((document.querySelector('#deadline') as HTMLSelectElement).value)});};
  const observer=new MutationObserver(update);observer.observe(dest,{childList:true,subtree:true});
  const motion=()=>setReduce(reduced.matches);reduced.addEventListener('change',motion);update();
  return()=>{observer.disconnect();reduced.removeEventListener('change',motion);cleanup.current()};
 },[]);
 function choose(h:number){
  const sel=document.querySelector<HTMLSelectElement>('#deadline')!;
  if(Number(sel.value)===h)return;
  previous.current=data.added;
  sel.value=String(h);
  sel.dispatchEvent(new Event('change',{bubbles:true}));
  setLast(x=>x+1);
  if(note.current&&!reduced.matches)getGsap()?.fromTo(note.current,{opacity:.65,y:5},{opacity:1,y:0,duration:.25,overwrite:true});
 }
 function inspect(){
  const node=document.querySelector<HTMLElement>('#evidence')!;
  const heading=node.querySelector<HTMLElement>('h2')!;
  heading.tabIndex=-1;heading.focus({preventScroll:true});
  history.replaceState(null,'','#evidence');
  cleanup.current();
  const gs=getGsap();
  if(!gs||reduced.matches){node.scrollIntoView({block:'start'});return;}
  const lenis=new Lenis({autoRaf:false,smoothWheel:false,syncTouch:false});
  let done=false;
  const frame=(t:number)=>lenis.raf(t*1000);
  const dispose=()=>{if(done)return;done=true;gs.ticker.remove(frame);lenis.destroy();clearTimeout(timer);window.removeEventListener('wheel',dispose);window.removeEventListener('touchstart',dispose)};
  const timer=setTimeout(dispose,1200);
  cleanup.current=dispose;
  gs.ticker.add(frame);
  window.addEventListener('wheel',dispose,{passive:true});
  window.addEventListener('touchstart',dispose,{passive:true});
  lenis.scrollTo(node,{offset:-12,duration:.52,onComplete:dispose});
 }
 return <div className="pilot-grid">
 <div className="pilot-decision">
  <p className="tag">Guided policy comparison</p>
  <h2 id="pilot-heading">What happens if the deadline moves?</h2>
  <p>Change the deadline only. Your region, complaint type and evidence-pause cap stay in place.</p>
  <div className="pilot-presets" role="group" aria-label="Deadline presets">
   {[{h:48,label:'Tighten the clock'},{h:72,label:'Reference deadline'},{h:96,label:'Extend the clock'}].map(({h,label})=><Button key={h} type="button" className="pilot-button" variant="outline" aria-pressed={data.deadline===h} onClick={()=>choose(h)}><strong>{h} h</strong><small>{label}</small></Button>)}
  </div>
  <div className="pilot-impact">
   <div><span className="sr-pilot">{fmt(data.added)}</span><b aria-hidden="true">{last&&!reduce?<CountUp key={last} from={previous.current} to={data.added} duration={.45} separator="," trigger="load"/>:fmt(data.added)}</b><small>Newly late vs. reference</small></div>
   <div><b>{fmt(data.removed)}</b><small>Cleared vs. reference</small></div>
  </div>
  <p role="status" ref={note}>Selected deadline: {data.deadline} hours. Same {fmt(data.total)} cases on both sides.</p>
  <Button className="pilot-inspect" type="button" onClick={inspect}>Inspect the evidence ↓</Button>
 </div>
 <aside className="pilot-guide" aria-label="Reading guide">
  <p className="tag">Case review / reading guide</p>
  <ScrollIndex className="pilot-scroll" selector="h3">
   <article>
    <section><h3>1. Start with a fixed scope</h3><p>Compare the same cases across both policies. Changing region or complaint type changes the evidence, not the rule.</p></section>
    <section><h3>2. Adjust one assumption</h3><p>Pick a deadline above or set an exact scenario below. The reference is 72 hours with a 24-hour cap on eligible evidence pauses.</p></section>
    <section><h3>3. Follow the reclassifications</h3><p>The Sankey shows cases that stay late, clear, or become late. Inspect a cohort before deciding which files to review.</p></section>
   </article>
  </ScrollIndex>
 </aside>
 </div>;
}
const pilot=document.querySelector('#toolkit-pilot');
if(pilot)createRoot(pilot).render(<Pilot/>);
