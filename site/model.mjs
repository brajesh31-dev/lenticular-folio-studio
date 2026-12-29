export const WIDTH=480;
export const HEIGHT=320;
export const FRAME_NAMES=Object.freeze(['Solar register','Folded tide','Night relay']);
export const DEFAULT=Object.freeze({pitch:8,frames:3,phase:0,view:'composite'});
export function normalize(input){
  if(!input||!Number.isFinite(input.pitch)||!Number.isFinite(input.frames)||!Number.isFinite(input.phase)||!['composite','phase'].includes(input.view))throw Error('Invalid strip settings.');
  const frames=Math.max(2,Math.min(3,Math.round(input.frames)));
  return Object.freeze({pitch:Math.max(4,Math.min(24,Math.round(input.pitch))),frames,
    phase:Math.max(0,Math.min(frames-1,Math.round(input.phase))),view:input.view});
}
export function layout(input){
  const cfg=normalize(input);
  const strips=[],counts=Array.from({length:cfg.frames},()=>0),columns=counts.slice();
  for(let x=0;x<WIDTH;x+=cfg.pitch){
    const i=strips.length,w=Math.min(cfg.pitch,WIDTH-x),frame=i%cfg.frames;
    const visible=cfg.view==='composite'||frame===cfg.phase;
    strips.push({i,x,w,frame,visible});
    counts[frame]++;columns[frame]+=w;
  }
  return {cfg,strips,counts,columns,visible:strips.filter(s=>s.visible).length,
    visibleColumns:strips.reduce((n,s)=>n+(s.visible?s.w:0),0)};
}
export class Bench{
  constructor(){this.reset();}
  reset(){this.current=DEFAULT;this.history=[];}
  apply(input){
    const next=normalize(input);
    if(Object.keys(next).every(k=>next[k]===this.current[k]))return false;
    this.history.push(this.current);
    if(this.history.length>32)this.history.shift();
    this.current=next;return true;
  }
  undo(){if(!this.history.length)return false;this.current=this.history.pop();return true;}
}
