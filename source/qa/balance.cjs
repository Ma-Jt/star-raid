const {Sortie,STEP}=require('../src/sim.js');
function rng(seed){return ()=> ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)}
function fly(lvl,w,policy,seed){
 let g=new Sortie(w,rng(seed)),x=w/2;
 if(lvl>=0){g.summon();g.level=lvl}
 const sample=Math.round((policy===1?.21:.33)/STEP);
 for(let i=0;i<370/STEP && !['won','lost'].includes(g.mode);i++){
   if(i%sample===0 && policy){
      let p=g.p.x;
      if(g.boss){
        x=g.boss.x;
        if(policy===1 && Math.abs(p-x)<g.bossW*.24)x=p;
      }else{
        let pool=[...g.enemies,...g.drops].sort((a,b)=>(b.y+(b.kind?70:0))-(a.y+(a.kind?70:0)));
        if(pool.length)x=pool[0].x;
      }
      if(policy===1){
        let threats=g.hostile.filter(h=>h.flight-h.t<.6&&h.flight-h.t>-.09);
        let danger=q=>threats.some(h=>Math.abs(h.tx-q)<26*g.u)||g.lasers.some(l=>l.t>.4&&Math.abs(l.x-q)<l.width/2+18*g.u);
        if(danger(x)||danger(p)){
          let best=Infinity;
          for(let j=36*g.u;j<w-32*g.u;j+=6){
            let cost=Math.abs(p-j)+Math.abs(x-j)*.42;
            if(!danger(j)&&cost<best){best=cost;x=j}
          }
        }
      }
   }
   g.step(STEP,{x});g.events=[];
   if(lvl<0&&(g.level===6||g.time>140))break;
 }
 return [Math.round(g.time),g.lives,g.level,Math.round((g.boss?.hp||0)/45),g.kills];
}
for(let w of [1360,400]){
 for(let mode of [0,1,2]){let arr=[];for(let n=1;n<=20;n++)arr.push(fly(-1,w,mode,n));console.log(w,'patrol',mode,arr.filter(a=>a[2]===6).length,'max',arr[0].map((_,j)=>arr.reduce((a,b)=>a+b[j],0)/arr.length))}
 for(let i=0;i<=6;i++) console.log(w,i,fly(i,w,0,4),fly(i,w,1,4));
}
