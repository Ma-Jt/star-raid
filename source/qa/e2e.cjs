const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const url=pathToFileURL(process.cwd()+'/../星际突袭.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request '+r.url())});
  await p.goto(url);await p.waitForFunction(()=>!!scene);
  const snap=async name=>p.screenshot({path:'qa/'+name+'.png'});
  const press=k=>p.keyboard.press(k);
  const play=()=>p.click('#play');
  await snap('wide');
  await p.click('[data-page="help"]');await snap('help');await press('Escape');
  await p.click('[data-page="guide"]');
  for(let i=0;i<=6;i++){await p.click('[data-level="'+i+'"]');assert(await p.locator('#gearName').textContent())}
  await press('Escape');await play();
  await p.keyboard.down('ArrowRight');await p.waitForTimeout(180);await p.keyboard.up('ArrowRight');
  assert(await p.evaluate(()=>gameState.p.x>gameState.w/2));
  await press('a');await p.click('#pause');const t=await p.evaluate(()=>gameState.time);
  await p.waitForTimeout(220);assert.equal(await p.evaluate(()=>gameState.time),t);
  await p.click('#pauseSound');assert(await p.evaluate(()=>audio.enabled===false));await press('Space');
  await press('m');assert(await p.evaluate(()=>audio.enabled));await press('p');await p.click('[data-action=home]');await play();
  const levels=new Set();let previous=-1,attack=false,k=0;
  for(;;){
   const st=await p.evaluate(()=>{
    const g=gameState;
    let pool=[...g.drops,...g.enemies].sort((a,b)=>(b.y+(b.kind?92:0))-(a.y+(a.kind?92:0)));
    let target=g.level===6?g.w/2:pool.length?pool[0].x:g.p.x;
    if(!g.boss){
     for(const h of g.hostile)if(h.flight-h.t<.32&&Math.abs(h.tx-target)<40)target+=target>g.w/2?-56:56
    }
    return {target:Math.round(target/g.w*innerWidth),level:g.level,lives:g.lives,score:g.score,kills:g.kills,sec:g.time.toFixed(2),mode:g.mode}
   });
   if(!levels.has(st.level)){levels.add(st.level);console.log(st);if(st.level===3||st.level===5||st.level===6)await snap('normal'+st.level)}
   if(st.mode==='won'||st.mode==='lost'){console.log(st);assert.equal(st.mode,'won');break}
   if(st.target!==previous){await p.mouse.click(st.target,680);previous=st.target}
   if(st.level===6&&!attack){await p.waitForTimeout(550);await p.click('#summon');attack=true}
   if(++k>900)throw Error('timeout');
   await p.waitForTimeout(145);
  }
  await p.waitForSelector('#overlay:not([hidden])');await snap('victory');assert.equal(await p.locator('#dialogTitle').textContent(),'守卫成功');
  await p.click('[data-action=start]');assert(await p.evaluate(()=>gameState.level===0&&gameState.lives===5&&gameState.score===0));
  await p.waitForSelector('#overlay:not([hidden])',{timeout:20000});await snap('loss');assert.equal(await p.locator('#dialogTitle').textContent(),'防线失守');
  await p.click('[data-action=home]');await p.reload();assert(+(await p.locator('#record').textContent())>10000);
  assert.deepEqual(errors,[]);console.log('PASS offline / controls / pause / all pickups / boss win / restart / loss / best score');
 }finally{await browser.close()}
})().catch(e=>{console.log(e.stack?.slice(0,900));process.exitCode=1});
