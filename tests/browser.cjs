const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/lenticular-folio-studio/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
async function text(page,id,value){assert.equal(await page.locator('#'+id).textContent(),String(value),id);}
async function receipt(page,n,v,cols,applied){
  await text(page,'total',n);await text(page,'visible',v);await text(page,'columns',cols+'/480');await text(page,'applied',applied);
  assert.equal(await page.locator('#strips > svg').count(),n);
  assert.equal(await page.locator('#strips > svg > image').count(),v);
  assert.equal(await page.locator('#strips > svg > rect').count(),n-v);
}
async function strip(page,i,x,w,frame,visible){
  const s=page.locator(`#strips > svg[data-index="${i}"]`);
  assert.equal(await s.getAttribute('x'),String(x));assert.equal(await s.getAttribute('width'),String(w));
  assert.equal(await s.getAttribute('viewBox'),x+' 0 '+w+' 320');
  assert.equal(await s.getAttribute('data-frame'),String(frame));assert.equal(await s.getAttribute('data-visible'),String(visible));
  if(visible){
    const image=s.locator('image');
    assert.equal(await image.getAttribute('x'),'0');assert.equal(await image.getAttribute('width'),'480');
    assert.ok((await image.getAttribute('href')).startsWith('./art/'+['solar','tide','relay'][frame]+'.svg?v='));
  }
}
async function overflow(page){
  const v=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>e.tagName)}));
  assert.ok(v.width<=v.viewport,JSON.stringify(v));
}
async function journey(browser,url,width,motion){
  const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});
  const page=await ctx.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
  for(const n of ['', 'work.html','solar.html','tide.html','relay.html','studio.html','privacy.html']){
    assert.equal((await page.goto(url+n)).status(),200);assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('img').evaluateAll(els=>els.every(e=>e.complete&&e.naturalWidth>0)),true);await overflow(page);
  }
  await page.goto(url+'lab.html');await page.locator('#strips > svg').first().waitFor({state:'visible'});
  await receipt(page,60,60,480,'8 / 3 / 0 / composite');
  await strip(page,0,0,8,0,true);await strip(page,1,8,8,1,true);await strip(page,59,472,8,2,true);
  await text(page,'strip-frame','Solar register');await text(page,'strip-range','0–7');
  assert.equal(await page.locator('#assignment li').count(),3);
  await page.waitForLoadState('networkidle');const original=await page.locator('.plate svg').first().screenshot();
  await page.locator('#view').selectOption({value:'phase'});
  await page.locator('#phase').focus();await page.keyboard.press('End');
  await text(page,'phase-draft',2);await receipt(page,60,60,480,'8 / 3 / 0 / composite');
  if(width<=390)await page.locator('#apply').tap();else await page.locator('#apply').click();
  await receipt(page,60,20,160,'8 / 3 / 2 / phase');
  await strip(page,0,0,8,0,false);await strip(page,2,16,8,2,true);
  await text(page,'strip-state','Masked');
  await page.waitForLoadState('networkidle');const masked=await page.locator('.plate svg').first().screenshot();assert.notDeepEqual(masked,original);
  await page.locator('#inspect').focus();await page.keyboard.press('End');
  await text(page,'strip-index',60);await text(page,'strip-range','472–479');await text(page,'strip-state','Contributes');
  await page.locator('#pitch').focus();await page.keyboard.press('End');await page.keyboard.press('ArrowLeft');
  await page.locator('#frames').selectOption({value:'2'});await text(page,'phase-draft',1);
  await page.locator('#apply').click();await receipt(page,21,10,230,'23 / 2 / 1 / phase');
  await strip(page,20,460,20,0,false);await text(page,'strip-index',21);await text(page,'strip-width',20);
  await text(page,'strip-frame','Solar register');await text(page,'strip-state','Masked');
  assert.equal(await page.locator('#marker').getAttribute('x'),'460.5');
  await page.locator('#apply').click();await text(page,'history',2);await text(page,'status','Settings unchanged.');
  await page.locator('#undo').click();await receipt(page,60,20,160,'8 / 3 / 2 / phase');await text(page,'strip-index',21);
  await page.locator('#reset').click();await receipt(page,60,60,480,'8 / 3 / 0 / composite');await text(page,'strip-index',1);
  await text(page,'history',0);assert.equal(await page.locator('#undo').isDisabled(),true);await overflow(page);
  assert.equal((await page.goto(url+'unknown')).status(),404);assert.match(await page.locator('h1').textContent(),/missing/);
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH,'Use an existing Chrome executable.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  try{for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
    await journey(browser,url,width,motion);console.log('Passed',width,motion);
  }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
