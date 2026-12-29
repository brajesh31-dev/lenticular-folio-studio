import {Bench,WIDTH,HEIGHT,FRAME_NAMES,layout} from './model.mjs?v=76def301a88e';
const sources=['./art/solar.svg?v=b09ffd2fec7f','./art/tide.svg?v=c99f6a1d6425','./art/relay.svg?v=06dcf760b78b'];
const ns='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id),model=new Bench();
let inspection=0;
const set=(id,v)=>{$(id).textContent=String(v);};
function create(tag,attrs){
  const el=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
  return el;
}
function phaseLimit(){
  const limit=Number($('frames').value)-1;
  $('phase').max=String(limit);
  if(Number($('phase').value)>limit)$('phase').value=String(limit);
}
function draft(){
  return {pitch:$('pitch').valueAsNumber,frames:Number($('frames').value),phase:$('phase').valueAsNumber,view:$('view').value};
}
function sync(){
  for(const id of ['pitch','frames','view'])$(id).value=String(model.current[id]);
  phaseLimit();$('phase').value=String(model.current.phase);readDraft();
}
function readDraft(){
  set('pitch-draft',$('pitch').value);set('phase-draft',$('phase').value);
}
function inspect(result){
  const s=result.strips[inspection];
  set('strip-index',s.i+1);set('strip-range',s.x+'–'+(s.x+s.w-1));
  set('strip-width',s.w);set('strip-frame',FRAME_NAMES[s.frame]);
  set('strip-state',s.visible?'Contributes':'Masked');
  $('marker').setAttribute('x',String(s.x+.5));
  $('marker').setAttribute('width',String(s.w-1));
}
function render(){
  const result=layout(model.current),fragment=document.createDocumentFragment();
  for(const strip of result.strips){
    // A nested viewport crops the same global source coordinate; never stretches the strip.
    const window=create('svg',{x:strip.x,y:0,width:strip.w,height:HEIGHT,
      viewBox:strip.x+' 0 '+strip.w+' '+HEIGHT,overflow:'hidden'});
    window.dataset.index=String(strip.i);window.dataset.frame=String(strip.frame);
    window.dataset.visible=String(strip.visible);
    if(strip.visible)window.append(create('image',{href:sources[strip.frame],x:0,y:0,width:WIDTH,height:HEIGHT}));
    else window.append(create('rect',{x:strip.x,y:0,width:strip.w,height:HEIGHT,fill:'#24242b'}));
    fragment.append(window);
  }
  $('strips').replaceChildren(fragment);
  set('total',result.strips.length);set('visible',result.visible);set('columns',result.visibleColumns+'/480');
  set('applied',result.cfg.pitch+' / '+result.cfg.frames+' / '+result.cfg.phase+' / '+result.cfg.view);
  set('history',model.history.length);$('undo').disabled=model.history.length===0;
  $('assignment').replaceChildren();
  for(const [i,count] of result.counts.entries()){
    const li=document.createElement('li');li.textContent=FRAME_NAMES[i]+': '+count+' strips / '+result.columns[i]+' columns';$('assignment').append(li);
  }
  inspection=Math.min(inspection,result.strips.length-1);
  $('inspect').max=String(result.strips.length-1);$('inspect').value=String(inspection);
  inspect(result);
}
for(const id of ['pitch','frames','phase','view'])$(id).addEventListener('input',()=>{
  phaseLimit();readDraft();set('status','Draft changed. Apply to rebuild.');
});
$('apply').addEventListener('click',()=>{
  try{const changed=model.apply(draft());sync();render();set('status',changed?'Plate rebuilt.':'Settings unchanged.');}
  catch(e){set('status',e.message);}
});
$('undo').addEventListener('click',()=>{if(model.undo()){sync();render();set('status','Previous applied settings restored.');}});
$('reset').addEventListener('click',()=>{model.reset();inspection=0;sync();render();set('status','Opening plate restored.');});
$('inspect').addEventListener('input',()=>{inspection=Number($('inspect').value);inspect(layout(model.current));});
sync();render();
