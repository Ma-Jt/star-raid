const assert=require('node:assert/strict');
const {Sortie,STEP}=require('../src/sim.js');
function quiet(w=1280){const g=new Sortie(w,()=>.6);g.enemies=[];g.spawnClock=999;return g}
function play(g,seconds,input={}){for(let n=0;n<seconds/STEP;n++)g.step(STEP,input)}
function foe(g,x,y,hp=1){return {x,y,vy:92,hp,max:hp,r:28,charge:0,flash:0}}
const check=(label,fn)=>{fn();console.log('PASS',label)}
check('5 lives, continual fire, fixed Y, both bounds, no horizontal enemy motion',()=>{
 const g=new Sortie(1200,()=>.5);assert.equal(g.lives,5);let y=g.p.y,opponents=g.enemies.map(e=>[e,e.x,e.y]);play(g,.2,{axis:-1});assert.equal(g.shots.length,4);assert.equal(g.p.y,y);assert(g.p.x<600);
 for(const [e,x,y0] of opponents){assert.equal(e.x,x);assert(e.y>y0)}
 play(g,1,{axis:-1});assert(g.p.x>0&&g.p.x<56);play(g,2,{axis:1});assert(g.p.x>1140&&g.p.x<1200)
});
check('single projectile hit and independent leak for every craft',()=>{
 let g=quiet();g.orb(g.p.x,609,g.p.x,.8,'red');play(g,.9);assert.equal(g.lives,4);
 g.enemies.push(foe(g,120,749),foe(g,200,749));play(g,.2);assert.equal(g.lives,2);assert.equal(g.enemies.length,0);play(g,1);assert.equal(g.lives,2);
 g.enemies.push(foe(g,120,749),foe(g,120,749));play(g,.2);assert.equal(g.mode,'lost');assert.equal(g.lives,0);g.summon();assert(!g.boss);
});
check('either kind falls from kill, no reward without pickup, extra life above five',()=>{
 for(const kind of ['power','life']){
   for(const catchIt of [false,true]){
     const g=quiet();g.random=()=>kind==='power'?.03:.99;
     g.down(foe(g,catchIt?g.p.x:85,162));assert.equal(g.drops.length,1);assert.equal(g.drops[0].y,162);assert.equal(g.lives,5);assert.equal(g.level,0);
     play(g,5);assert.equal(g.drops.length,0);assert.equal(g.level,+(catchIt&&kind==='power'));assert.equal(g.lives,5+(catchIt&&kind==='life'));
   }
 }
});
check('two, four, six, arc, escorts, pierce, gold beam contact, max level',()=>{
 const g=quiet();
 for(let level=0;level<=6;level++){
   if(level){g.drops=[{kind:'power',t:0,x:g.p.x,y:g.p.y,vy:1}];g.dropsStep(STEP)}
   assert.equal(g.level,level);g.shots=[];g.fire(STEP);
   if(level<=2)assert.equal(g.shots.length,2*(level+1));
   if(level===3){assert(g.shots[0].vx<-700);assert(g.shots.at(-1).vx>700)}
   if(level===4)assert(g.shots.some(s=>s.seek));
   if(level===5)assert(g.shots.some(s=>s.pierce));
 }
 g.enemies=[foe(g,g.beamX[0]-37,131,99999),foe(g,g.beamX[1]+38,448,99999),foe(g,102,420,1)];g.step(STEP,{});assert.equal(g.enemies.length,1);
 assert.equal(g.shots.length,0);assert.equal(g.kills,2)
});
check('summon possible at every level, four distinct attack phases, tiered clear times',()=>{
 for(const w of [400,1000,1410]){
  const times=[];
  for(let i=0;i<=6;i++){
   const g=quiet(w);g.level=i;g.summon();assert.equal(g.mode,'boss');
   g.lives=1000;
   let seen=new Set(),curve=false,marker=false,laser=false,wall=false;
   while(g.time<600 && g.mode==='boss'){
     g.step(STEP,{});seen.add(g.boss.phase);g.events.length=0;
     if(g.hostile.some(h=>h.curve))curve=true;
     if(g.markers.length)marker=true;
     if(g.lasers.length)laser=true;
     if(g.hostile.filter(h=>h.kind==='red').length>10)wall=true;
   }
   assert.equal(g.mode,'won');assert.equal(g.score,10000);
   if(i<5){assert.equal(seen.size,5);assert(curve&&marker&&laser&&wall)}
   times.push(g.time.toFixed(2));
   if(i===6){assert(g.time<12);assert(g.lives>=996)}
   if(i===5||i===4)assert(g.lives<=995)
  }
  console.log(w,'no movement, extra lives, seconds by tier',...times);
  for(let i=1;i<=6;i++)assert(+times[i]<+times[i-1])
 }
});
