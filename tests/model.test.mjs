import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {WIDTH,HEIGHT,DEFAULT,normalize,layout,Bench} from '../site/model.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site');
test('every valid pitch/frame/phase/view partition agrees with independent column-by-column oracle',()=>{
  let cases=0,columns=0;
  for(let pitch=4;pitch<=24;pitch++)for(const frames of [2,3])for(let phase=0;phase<frames;phase++)for(const view of ['composite','phase']){
    const result=layout({pitch,frames,phase,view}),seen=Array(WIDTH).fill(0);
    const expected=Array.from({length:WIDTH},(_,x)=>Math.floor(x/pitch)%frames);
    let active=0;
    for(const [i,s] of result.strips.entries()){
      assert.equal(s.i,i);assert.ok(s.w>=1&&s.w<=pitch);
      assert.equal(s.frame,expected[s.x]);
      assert.equal(s.visible,view==='composite'||s.frame===phase);
      for(let x=s.x;x<s.x+s.w;x++){
        assert.equal(expected[x],s.frame);seen[x]++;if(s.visible)active++;
      }
    }
    assert.ok(seen.every(v=>v===1));
    assert.equal(result.columns.reduce((a,b)=>a+b,0),WIDTH);
    for(let i=0;i<frames;i++)assert.equal(result.columns[i],expected.filter(v=>v===i).length);
    assert.equal(active,result.visibleColumns);
    assert.equal(result.visible,result.strips.filter(s=>s.visible).length);
    cases++;columns+=WIDTH;
  }
  assert.equal(cases,210);assert.equal(columns,100800);
});
test('partial final strip and exact non-overlapping half-open coordinates',()=>{
  const p=layout({...DEFAULT,pitch:23});assert.equal(p.strips.length,21);
  assert.deepEqual(p.strips.at(-1),{i:20,x:460,w:20,frame:2,visible:true});
  for(let i=1;i<p.strips.length;i++)assert.equal(p.strips[i-1].x+p.strips[i-1].w,p.strips[i].x);
});
test('known default and endpoint phase exact totals',()=>{
  const p=layout(DEFAULT);assert.equal(p.strips.length,60);assert.deepEqual(p.counts,[20,20,20]);assert.deepEqual(p.columns,[160,160,160]);
  assert.equal(p.visible,60);assert.equal(p.visibleColumns,480);
  for(const phase of [0,1,2]){
    const q=layout({...DEFAULT,phase,view:'phase'});
    assert.equal(q.visible,20);assert.equal(q.visibleColumns,160);
    assert.ok(q.strips.filter(s=>s.visible).every(s=>s.frame===phase));
  }
});
test('phase partitions union to full plate, no overlap',()=>{
  for(let pitch=4;pitch<=24;pitch++)for(const frames of [2,3]){
    const counts=Array(WIDTH).fill(0);
    for(let phase=0;phase<frames;phase++)for(const s of layout({pitch,frames,phase,view:'phase'}).strips.filter(s=>s.visible))
      for(let x=s.x;x<s.x+s.w;x++)counts[x]++;
    assert.ok(counts.every(n=>n===1));
  }
});
test('bounded clamping and invalid view/nonfinite rejection',()=>{
  assert.deepEqual(normalize({pitch:100,frames:1,phase:7,view:'phase'}),{pitch:24,frames:2,phase:1,view:'phase'});
  assert.deepEqual(normalize({pitch:0,frames:4,phase:-2,view:'composite'}),{pitch:4,frames:3,phase:0,view:'composite'});
  for(const x of [null,{...DEFAULT,view:'bad'},{...DEFAULT,phase:Infinity},{...DEFAULT,pitch:'8'}])assert.throws(()=>normalize(x));
});
test('actual snapshot history and no-op/invalid restore',()=>{
  const b=new Bench();assert.equal(b.apply(DEFAULT),false);
  b.apply({...DEFAULT,view:'phase',phase:2});assert.equal(b.history.length,1);
  const prior=b.current;assert.throws(()=>b.apply(null));assert.equal(b.current,prior);
  assert.equal(b.undo(),true);assert.deepEqual(b.current,DEFAULT);assert.equal(b.undo(),false);
  for(let i=0;i<40;i++)b.apply({...DEFAULT,pitch:i%21+4});
  assert.equal(b.history.length,32);b.reset();assert.equal(b.history.length,0);assert.deepEqual(b.current,DEFAULT);
});
test('all source frames same geometry and distinct source',()=>{
  const hashes=new Set();
  for(const f of ['solar','tide','relay']){
    const text=fs.readFileSync(path.join(root,'art',f+'.svg'),'utf8');
    assert.ok(text.includes('viewBox="0 0 '+WIDTH+' '+HEIGHT+'"'));
    hashes.add(crypto.createHash('sha256').update(text).digest('hex'));
  }
  assert.equal(hashes.size,3);
});
test('exact 8 canonical routes, static assets and cache references',()=>{
  const base='https://brajesh31-dev.github.io/lenticular-folio-studio/';
  const hash=n=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex').slice(0,12);
  const pages=fs.readdirSync(root).filter(n=>n.endsWith('.html'));assert.equal(pages.length,9);
  for(const n of pages){
    const t=fs.readFileSync(path.join(root,n),'utf8'),canonical=t.match(/rel="canonical" href="([^"]+)"/);
    if(n==='404.html')assert.equal(canonical,null);else assert.equal(canonical[1],base+(n==='index.html'?'':n));
    for(const m of t.matchAll(/(?:\.\/|\/lenticular-folio-studio\/)([^"\s?]+)\?v=([a-f0-9]{12})/g))assert.equal(hash(m[1]),m[2]);
    assert.ok(t.includes("object-src 'none'"));
  }
  const app=fs.readFileSync(path.join(root,'lab.mjs'),'utf8');
  for(const n of ['model.mjs','art/solar.svg','art/tide.svg','art/relay.svg'])assert.ok(app.includes(n+'?v='+hash(n)));
});
