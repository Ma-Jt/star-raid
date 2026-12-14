const {chromium}=require('playwright-core');
const {pathToFileURL}=require('url');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('ERR',e.stack?.substring(0,500)));p.on('console',m=>console.log(m.type(),m.text().slice(0,140)));
 let snap=async(name)=>{await p.waitForTimeout(240);await p.screenshot({path:'qa/'+name+'.png'})};
 await p.goto(pathToFileURL(process.cwd()+'/../星际突袭.html').href);
 await p.waitForTimeout(470);
 console.log(await p.evaluate(()=>({phaser:typeof Phaser, canvases:document.querySelectorAll('canvas').length,scene:!!scene,screenW})));
 await snap('home');
 await p.click('[data-page=guide]');await p.click('[data-level="5"]');await snap('guide');
 await p.keyboard.press('Escape');await p.click('#play');await p.waitForTimeout(440);await snap('patrol');
 await p.keyboard.down('ArrowLeft');await p.waitForTimeout(220);await p.keyboard.up('ArrowLeft');
 await p.keyboard.press('Space');await snap('pause');
 await p.keyboard.press('Space');await p.click('#summon');await p.waitForTimeout(3300);await snap('boss');
 await p.evaluate(()=>{gameState.p.x=gameState.w/2;gameState.level=6;onEvent({type:'upgrade',level:6,x:gameState.p.x,y:709})});await snap('gold');
 await p.evaluate(()=>home());await p.setViewportSize({width:390,height:844});await snap('phone');
 await p.click('#play');await p.waitForTimeout(400);await snap('phplay');
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).substring(0,800));process.exitCode=1})
