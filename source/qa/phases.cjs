const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const size of [{width:1440,height:810},{width:390,height:844},{width:812,height:375}]){
    const p=await browser.newPage({viewport:size,hasTouch:true,deviceScaleFactor:1});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    const snap=n=>p.screenshot({path:'qa/'+size.width+n+'.png'});
    await p.goto(pathToFileURL(process.cwd()+'/../星际突袭.html').href);await p.waitForFunction(()=>!!scene);await snap('menu');
    await p.tap('#play');await p.touchscreen.tap(size.width*.22,size.height*.72);await p.waitForTimeout(600);
    assert(Math.abs(await p.evaluate(()=>gameState.p.x/gameState.w)-.22)<.02);
    await snap('touch');
    await p.tap('#summon');await p.waitForFunction(()=>gameState.mode==='boss');
    for(const [name,time] of Object.entries({wave:3.62,bend:9.73,aim:14.98,warning:19.72,laser:20.75})){
      await p.evaluate(time=>{
        gameState=new Sortie(screenW,()=>.34);gameState.summon();gameState.level=4;fx=new Effects();
        for(let i=0;i<time/STEP;i++){
          gameState.p.inv=1;gameState.step(STEP,{});
        }
        gameState.p.inv=0;gameState.events.length=0;updateHud(true)
      },time);
      await p.waitForTimeout(65);await snap(name);
    }
    await p.tap('#pause');assert.equal(await p.evaluate(()=>modal),'pause');await p.tap('[data-action=back]');
    assert.deepEqual(errors,[]);console.log('PASS touch, boss phases and pause',size);await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.log(e.stack?.slice(0,600));process.exitCode=1})
