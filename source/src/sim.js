// Coordinates use one plane, with a fixed-height sky and a width set by the viewport.
const gear = [
  ['双联速射','当前火力几乎无法击败 BOSS','基础双排，持续向正前方开火'],
  ['四联机炮','现在击败 BOSS 几乎不可能','四排齐射，扩大正面拦截范围'],
  ['六联重炮','击败 BOSS 只有一线希望','六排重炮，强化正面火力'],
  ['弧光弹幕','有机会击败 BOSS，但仍极难','弹道展开，覆盖前方 120° 扇面'],
  ['追星僚机','有望击败 BOSS，注意连续闪避','双僚机加入，发射追踪弹'],
  ['赤焰风暴','胜算很高，仍要灵活躲避','穿透弹幕、双僚机与高能脉冲'],
  ['双极激光','你已经可以轻松面对最终挑战！','金色双激光，触及普通敌机即摧毁']
];
const attacks = ['裂隙弹幕','回旋星潮','追猎齐射','天罚光阵'];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const WORLD_H=800;
const STEP=1/120;
class Sortie {
  constructor(width,random=Math.random) {
    this.random=random;
    this.w=width; this.u=clamp(width/1040,.62,1.08);
    this.top=width<670?104:77; this.base=778;
    this.time=0; this.wave=1; this.score=0; this.kills=0; this.dry=0;
    this.lives=5; this.level=0; this.mode='patrol'; this.reason='';
    this.p={x:width/2,y:709,steer:0,inv:0,shine:0};
    this.boss=null; this.enemies=[]; this.shots=[]; this.hostile=[];
    this.drops=[]; this.lasers=[]; this.markers=[]; this.events=[];
    this.fireClock=0; this.volleys=0; this.enemyClock=1.22; this.spawnClock=2.55;
    this.opening=true; this.spawn(); this.opening=false;
  }
  range(a,b){return a+this.random()*(b-a)}
  signal(type,x=0,y=0,more={}){this.events.push({type,x,y,...more})}
  get bossW(){return Math.min(this.w*.79,550)}
  get speed(){return Math.max(440,this.w*.72)}
  get beamX(){return [this.p.x-33*this.u,this.p.x+33*this.u]}
  get beamRadius(){return 23*this.u}
  get danger(){return Math.min(1,(this.wave-1)/8)}
  spawn(){
    const {w,u,random,opening}=this;
    const max=(w<620?2:3)+(this.wave>=4?1:0);
    let count=opening?(w<620?3:4):1+Math.floor(random()*max);
    if(this.wave>2 && count===1 && random()<.55) count++;
    // Each formation uses a new subset of shuffled, well-spaced lanes.
    const slots=Math.max(count,Math.min(11,Math.floor(w/(104*u))));
    const lanes=Array.from({length:slots},(_,i)=>i);
    for(let i=0;i<count;i++){
      const s=lanes.splice(Math.floor(random()*lanes.length),1)[0];
      let x=opening?w*(count===4?[.17,.36,.5,.79]:[.19,.5,.81])[i]:w*(s+this.range(.32,.68))/slots;
      x=clamp(x,42*u,w-42*u);
      const heavy=opening?i===0:this.wave>=2 && random()<.18+this.danger*.22;
      const hp=heavy?4+Math.floor(this.danger*4):this.wave>3?2:1;
      this.enemies.push({x,y:opening?this.top+[42,113,67,94][i]:this.top-38*u-i*30*u,
        vy:this.range(84,109)*(1+this.danger*.72)*(heavy?.75:1),hp,max:hp,
        r:(heavy?34:27)*u,heavy,flash:0,charge:0});
    }
  }
  summon(){
    if(this.mode!=='patrol') return;
    this.mode='boss'; this.hostile=[];this.enemies=[];this.shots=[];
    this.boss={x:this.w/2,y:-160,w:this.bossW,t:0,hp:4500,max:4500,phase:-1,
      clock:0,next:0,index:0,flash:0,age:0};
    this.signal('summon');
  }
  bullet(x,y,vx,vy,extra={}){
    this.shots.push({x,y,vx,vy,r:4*this.u,power:1,kind:this.level,...extra});
  }
  fire(dt){
    const {p,u,level:L,boss:b}=this;
    if(L===6){
      for(const x of this.beamX){
        for(const e of this.enemies)if(e.hp>0 && e.y>=this.top-8 && e.y<=p.y+3 && Math.abs(x-e.x)<=e.r+this.beamRadius)e.hp=0;
        if(b && b.t>1.85 && Math.abs(x-b.x)<b.w*.47+this.beamRadius)this.hitBoss(250*dt);
      }
      return;
    }
    this.fireClock-=dt;
    if(this.fireClock>0)return;
    this.fireClock+=[.137,.131,.123,.129,.124,.118][L];
    const seq=this.volleys++;
    this.signal('fire',p.x,p.y);
    const v=860;
    if(L<3){
      for(let i=0;i<=L;i++) for(const d of [-1,1]){
        this.bullet(p.x+d*(10+14*i)*u,p.y-(23-i*7)*u,0,-v);
      }
    } else {
      const n=L===5?16:12;
      for(let j=0;j<n;j++){
        let a=(j/(n-1)-.5)*2.0944;
        if(Math.abs(a)<.12)a*=.22;
        this.bullet(p.x+Math.sin(a)*30*u,p.y-(23-Math.abs(a)*18)*u,Math.sin(a)*v,-Math.cos(a)*v,
          {power:L===5?2.45:L===4?1.88:1.45,pierce:L===5});
      }
      if(L>=4 && seq%(L===4?3:2)===0) for(const d of [-1,1]){
        this.bullet(p.x+58*d*u,p.y-10*u,d*115,-590,{kind:7,power:L===4?5:6,r:6*u,seek:true});
      }
      if(L===5 && seq%4===0)this.bullet(p.x,p.y-34*u,0,-810,{kind:8,r:22*u,power:10,pierce:true});
    }
  }
  hitBoss(amount){
    let b=this.boss;
    b.hp=Math.max(0,b.hp-amount*[.75,.75,.76,1.19,1,.87,1][this.level]);
    if(b.flash<=0){
      b.flash=.056; this.signal('spark',clamp(this.p.x,b.x-b.w*.4,b.x+b.w*.4)+this.range(-14,14),b.y+b.w*.187);
    }
  }
  shotsStep(dt){
    const {boss:b,u,w}=this;
    for(const s of this.shots){
      if(s.seek){
        let target=b,near=Infinity;
        for(const e of this.enemies){
          if(e.hp<=0||e.y>s.y+30)continue;
          const dist=Math.hypot(e.x-s.x,e.y-s.y);
          if(dist<near){target=e;near=dist}
        }
        if(target){
          const a=Math.atan2(target.y-s.y,target.x-s.x);
          s.vx+=(Math.cos(a)*720-s.vx)*dt*12;s.vy+=(Math.sin(a)*720-s.vy)*dt*12;
        }
      }
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(b && b.t>1.85 && Math.abs(s.x-b.x)<b.w*.46+s.r && Math.abs(s.y-b.y)<b.w*.164+s.r){
        this.hitBoss(s.power);s.dead=true;
      }
      for(const e of this.enemies){
        if(e.hp<=0||e.y<this.top+20||Math.abs(s.x-e.x)>e.r+s.r||Math.abs(s.y-e.y)>e.r*.83+s.r)continue;
        if(s.pierce){s.hits??=new Set();if(s.hits.has(e))continue;s.hits.add(e)}
        e.hp-=s.power;e.flash=.058;
        if(e.hp>0)this.signal('spark',s.x,s.y);
        if(!s.pierce){s.dead=true;break}
      }
    }
    this.shots=this.shots.filter(s=>!s.dead && s.y>this.top-40 && s.x>-35 && s.x<w+35 && s.y<800);
  }
  down(e){
    this.kills++;this.score+=e.heavy?250:100;
    this.signal('kill',e.x,e.y,{heavy:e.heavy,points:e.heavy?250:100});
    const roll=this.random();
    this.dry++;
    let kind='';
    if(this.level<6 && (this.dry>=7 || (this.kills===3 && this.dry===3) || roll<.085)){
      kind='power';this.dry=0;
    }else if(roll>.95)kind='life';
    if(kind)this.drops.push({x:e.x,y:Math.min(this.p.y-30,e.y),vy:156,t:0,kind});
  }
  dropsStep(dt){
    for(const d of this.drops){
      d.y+=dt*d.vy;d.t+=dt;
      if(Math.abs(d.y-this.p.y)<36*this.u+10 && Math.abs(d.x-this.p.x)<47*this.u+7){
        d.dead=true;
        if(d.kind==='life'){this.lives++;this.signal('heart',d.x,d.y)}
        else if(this.level<6){
          this.level++;this.p.shine=this.level===6?2.4:1.05;
          this.fireClock=0;this.volleys=0;
          this.signal('upgrade',this.p.x,this.p.y,{level:this.level});
        }else{this.score+=500;this.signal('bonus',d.x,d.y)}
      }
    }
    this.drops=this.drops.filter(d=>!d.dead && d.y<835);
  }
  hurt(x,leak=false){
    if(this.lives<=0||(!leak && this.p.inv>0))return;
    this.lives--; if(!leak)this.p.inv=1.15;
    this.signal('hurt',x,leak?this.base:this.p.y,{leak});
    if(this.lives===0){
      this.reason=leak?'敌机突破了大本营防线':'战机被敌方火力击毁';
      this.mode='lost';this.signal('lost',this.p.x,this.p.y);
    }
  }
  patrol(dt){
    this.wave=1+Math.floor(this.time/13);
    this.spawnClock-=dt;this.enemyClock-=dt;
    if(this.spawnClock<=0){
      this.spawn();this.spawnClock+=this.range(1.6,2.18)-.48*this.danger;
    }
    if(this.enemyClock<=0){
      const pool=this.enemies.filter(e=>e.y>=this.top-8 && e.y<415 && e.hp>0 && !e.charge);
      if(pool.length){
        const e=pool[Math.floor(this.random()*pool.length)];
        e.charge=.33; e.aim=this.p.x;
        this.enemyClock=this.range(1.81,2.39)-this.danger*.67;
      }
    }
    for(const e of this.enemies){
      e.y+=dt*e.vy;e.flash-=dt;
      if(e.charge>0 && (e.charge-=dt)<=0 && e.hp>0){
        const flight=this.range(1.38,1.78)-.25*this.danger;
        const y=e.y+e.r*.68;
        this.orb(e.x,y,e.aim,flight,'red');
        this.signal('enemyfire',e.x,y);
      }
    }
  }
  orb(x,y,tx,flight,kind,extra={}){
    this.hostile.push({x,y,x0:x,y0:y,tx,flight,kind,t:0,r:9*this.u+1,...extra});
  }
  bossStep(dt){
    const b=this.boss,{w,p,u}=this;
    b.t+=dt;b.flash-=dt;
    const dest=this.top+b.w*.255+10;
    b.y=dest-(dest+b.w*.32)*Math.pow(Math.max(0,1-b.t/1.85),3)+Math.sin(b.t*1.8)*6;
    if(b.t<1.85)return;
    b.age+=dt;
    b.clock-=dt;b.next-=dt;
    if(b.clock<=0){
      b.phase=(b.phase+1)%4;b.index=0;b.next=.56;
      b.clock=[5.9,5.6,5.4,6.35][b.phase];
      this.signal('attack',b.x,b.y,{phase:b.phase});
    }
    if(b.next>0)return;
    const i=b.index++,y=b.y+b.w*.18;
    const rounds=[3,3,5,3][b.phase];
    if(i>=rounds){b.next=10;return}
    b.next=[1.43,1.38,.79,1.97][b.phase];
    this.signal('salvo',b.x,y,{phase:b.phase});
    if(b.phase===0){
      const step=33*u, count=Math.ceil(w/step), gap=Math.max(108*u,w*.092);
      if(!i){b.gap=clamp(p.x+(p.x<w/2?1:-1)*w*.15,w*.12,w*.88)}
      else b.gap=clamp(b.gap+(b.gap<w/2?1:-1)*this.range(.14,.25)*w,.095*w,.905*w);
      const second=(b.gap+w*.5)%w;
      for(let j=0;j<count;j++){
        const tx=(j+.5)*w/count;
        if(Math.min(Math.abs(tx-b.gap),Math.abs(tx-second))<gap*.5)continue;
        this.orb(b.x+(tx/w-.5)*b.w*.82,y,tx,1.72,'red',{spread:true});
      }
    } else if(b.phase===1){
      const step=clamp(98*u,67,115),off=this.range(0,step);
      for(let a=-step;a<w+step;a+=step){
        const tx=a+off;
        this.orb(b.x+(tx/w-.5)*b.w*.68,y,tx,1.72,'violet',{curve:(i%2?-1:1)*Math.min(109,w*.13),r:11*u,spread:true});
      }
    } else if(b.phase===2){
      const x=b.x+[.25,-.25,0,-.25,.25][i]*b.w;
      const target=p.x;
      this.markers.push({x,y,tx:target,t:.33});
      for(let j=-2;j<=2;j++)this.orb(x,y,target+j*(76*u+9),1.13,'amber',{t:-.32,r:10*u});
    } else {
      const slots=w<660?5:7;
      const step=w/slots;
      const parity=Math.floor(p.x/step)%2;
      for(let j=parity;j<slots;j+=2)this.lasers.push({x:(j+.5)*step,width:step*1.03,t:0,y,source:b.x+((j+.5)/slots-.5)*b.w*.65});
    }
  }
  incoming(dt){
    const {p,u}=this;
    for(const h of this.hostile){
      h.t+=dt;if(h.t<0)continue;
      const a=h.t/h.flight;
      // The fan becomes parallel well above the fighter, so the gap is readable.
      const f=h.spread?Math.min(1,1-Math.pow(Math.max(0,1-a*1.48),2)):a;
      h.y=h.y0+(p.y-h.y0)*a;
      h.x=h.x0+(h.tx-h.x0)*f+(h.curve?Math.sin(a*2*Math.PI)*h.curve:0);
      if(Math.hypot(h.x-p.x,h.y-p.y)<h.r+8*u){this.hurt(p.x);h.dead=true}
    }
    this.hostile=this.hostile.filter(h=>!h.dead && h.y<830);
    for(const m of this.markers)m.t-=dt;
    this.markers=this.markers.filter(m=>m.t>0);
    for(const l of this.lasers){
      l.t+=dt;
      if(l.t>=1.24 && Math.abs(p.x-l.x)<l.width*.5+6*u)this.hurt(p.x);
    }
    this.lasers=this.lasers.filter(l=>l.t<1.78);
  }
  step(dt,input){
    if(this.mode!=='patrol' && this.mode!=='boss')return;
    const {p,u}=this;
    this.time+=dt;p.inv-=dt;p.shine-=dt;
    const distance=dt*this.speed*(input.slow?.4:1);
    const dx=input.axis?input.axis*distance:input.x==null?0:clamp(input.x-p.x,-distance,distance);
    p.steer+=(dx/distance-p.steer)*dt*11;
    p.x=clamp(p.x+dx,32*u,this.w-32*u);
    if(this.boss)this.bossStep(dt);else this.patrol(dt);
    this.fire(dt);this.shotsStep(dt);
    if(this.boss && this.boss.hp<=0){
      this.score+=10000;this.mode='won';this.signal('won',this.boss.x,this.boss.y);
      this.hostile=[];this.lasers=[];this.markers=[];return;
    }
    for(const e of this.enemies){
      if(e.hp<=0)this.down(e);
      else if(e.y+e.r>=this.base){e.hp=0;this.hurt(e.x,true)}
    }
    this.enemies=this.enemies.filter(e=>e.hp>0);
    if(this.lives>0)this.dropsStep(dt);
    this.incoming(dt);
  }
}
if(typeof module!=='undefined' && module.exports)module.exports={Sortie,STEP,gear};
