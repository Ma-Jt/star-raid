const ice='#49ddff',gold='#ffb31b',pink='#ff2261';
const colors=[ice,'#1daaff','#00ffcf','#38aaff','#8872ff','#ff6630',gold,'#e7a3ff','#ffcd37'];
const spriteRect={boss:[0,0,1254,650],player:[10,752,429,408],red:[442,794,368,327],heavy:[831,778,381,385]};
const tau=Math.PI*2;
function path(c,p,col){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill();
}
function disc(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function ring(c,x,y,r,col,l=2){
  c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function label(c,x,y,str,col,size){
  c.font='900 '+size+'px "Menlo","PingFang SC","Microsoft YaHei",sans-serif';
  c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#030620';
  c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
}
const halos={};
function glow(c,x,y,w,col,h=w){
  if(!halos[col]){
    const a=document.createElement('canvas');a.width=a.height=112;
    const q=a.getContext('2d'),g=q.createRadialGradient(56,56,0,56,56,56);
    g.addColorStop(0,col+'ec');g.addColorStop(.28,col+'80');g.addColorStop(.65,col+'25');g.addColorStop(1,col+'00');
    box(q,0,0,112,112,g);halos[col]=a;
  }
  c.drawImage(halos[col],x-w,y-h,w*2,h*2)
}
function sprite(c,name,x,y,w,h){
  const r=spriteRect[name];
  c.drawImage(fleet,...r,x-w*.5,y-h*.5,w,h)
}
function glint(c,x,y,r,col){
  path(c,[x,y-r,x+r*.18,y-r*.18,x+r,y,x+r*.18,y+r*.18,x,y+r,x-r*.18,y+r*.18,x-r,y,x-r*.18,y-r*.18],col);
}
function hero(c,g,t){
  const {p,u,level:L}=g,col=colors[L];
  c.save();c.translate(p.x,p.y);c.scale(u,u);
  if(p.inv>0){
    ring(c,0,0,48+Math.sin(t*13)*4,'#effaff',2);glow(c,0,0,67,ice);
    if(Math.sin(t*35)>0)c.globalAlpha=.56;
  }
  if(L===6||p.shine>0){
    c.save();c.globalCompositeOperation='lighter';glow(c,0,2,95+Math.sin(t*12)*9,L===6?gold:col);
    if(p.shine>0)ring(c,0,0,40+((t*95)%68),col+'88');
    for(let j=0;j<11;j++){
      const a=j*tau/11+t*1.6,r=46+(j*19%25);
      glint(c,Math.cos(a)*r,Math.sin(a)*r,5+3*Math.sin(j+t*10),'#ffffbf');
    }
    c.restore()
  }
  c.scale(1-.065*Math.abs(p.steer),1);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    const rocket=26+Math.sin(t*48+s)*4+Math.cos(t*15)*4;
    glow(c,8,42,22,L===6?gold:ice,45);
    path(c,[2,31,14,31,12,43,8,34+rocket,4,45],L===6?'#ff921b':'#0082ff');
    path(c,[4,32,12,32,10,46,8,31+rocket*.82,6,46],L===6?'#ffff9d':'#45f7ff');
    path(c,[5,34,11,34,8,51],'#ffffff');
    if(L>=2){
      path(c,[13,-6,45,-15,41,9,49,27,27,22,15,28],'#071030');
      path(c,[14,0,43,-11,37,10,45,24,26,19],'#3564c3');
      path(c,[19,4,42,-9,37,1,32,17],col);
      path(c,[16,3,42,-10,35,-2,23,5],'#effaff')
    }
    if(L>=3){
      path(c,[29,9,50,-21,48,7,56,19,37,14],'#070d2b');
      path(c,[31,8,48,-15,45,7,52,16,37,11],col);
      path(c,[34,8,47,-12,40,8],'#fcfeff');
      disc(c,42,6,5,'#0f2a55');disc(c,42,6,3,col)
    }
    if(L>=4 && L<6){
      c.save();c.translate(59,5+Math.sin(t*4)*4);
      glow(c,0,10,12,col,26);
      path(c,[-11,9,-9,-11,0,-25,9,-11,11,9,4,16,-4,16],'#080c34');
      path(c,[-8,7,-7,-10,0,-22,7,-10,8,7,0,14],L===5?'#ff5221':'#8240ff');
      path(c,[-7,6,0,-20,7,6,0,1],'#fff');
      box(c,-3,-7,6,17,'#153268');box(c,-2,-5,4,9,col);c.restore()
    }
    c.restore()
  }
  sprite(c,'player',0,-2,84,80);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    if(L>=1){
      const count=L>=2?2:1;
      for(let j=0;j<count;j++){
        const x=21+13*j,y=-21+10*j;
        box(c,x-5,y,10,32,'#09132d');box(c,x-3,y+2,6,25,'#7d91b7');
        box(c,x-2,y+4,3,16,'#fff');box(c,x-4,y-1,8,4,col);
        box(c,x-4,y+18,8,9,'#243965');box(c,x-3,y+20,6,3,col)
      }
    }
    if(L===5){
      path(c,[3,-9,11,-35,14,-20,18,7,11,17],'#e03520');
      path(c,[6,-8,11,-29,11,-8,16,4,10,7],'#ffd444')
    }
    if(L===6){
      path(c,[9,-14,18,-4,18,13,42,15,53,-10,52,17,59,28,21,25,9,14],'#cc5a0a');
      path(c,[11,-9,24,6,42,18,51,-6,48,17,56,24,19,19],'#ffea65');
      c.translate(33,0);
      path(c,[-13,-21,-9,-41,9,-41,13,-21,12,13,6,22,-6,22,-12,13],'#4b1b09');
      box(c,-8,-40,16,40,'#ffd13f');box(c,-4,-40,8,55,'#73401f');
      box(c,-2,-42,4,56,'#fffabc');box(c,-10,-33,20,6,'#ff8b13');
      box(c,-10,-35,20,3,'#fffde7');
      for(let j=0;j<3;j++){box(c,-11,-20+8*j,22,6,'#ffab12');box(c,-11,-20+8*j,22,2,'#fffac3')}
      glow(c,0,-40,32,gold);disc(c,0,-40,7,'#ffffcd')
    }
    c.restore()
  }
  disc(c,0,0,5,'#001842');disc(c,0,0,3.6,'#f9ffff');disc(c,0,0,2,ice);
  c.restore()
}
function drawShots(c,g,t){
  const {u,p}=g;
  c.save();c.globalCompositeOperation='lighter';
  if(g.level===6){
    for(let x of g.beamX){
      let y=p.y-33*u,r=g.beamRadius;
      const b=g.boss,top=b&&b.t>1.85&&Math.abs(b.x-x)<b.w*.47+r?b.y+b.w*.153:0;
      const grad=c.createLinearGradient(x-r*1.85,0,x+r*1.85,0);
      ['#ff720000','#ff811771','#ffb519fa','#fff781','#ffffff','#fff781','#ffb519fa','#ff811771','#ff720000'].forEach((s,i)=>grad.addColorStop(i/8,s));
      box(c,x-r*1.85,top,r*3.7,y-top,grad);
      box(c,x-r*.3,top,r*.6,y-top,'#ffffec');
      for(const sign of [-1,1]){
        for(let k=0;k<14;k++){
          const yy=y-(k*53+t*870)%735;
          if(yy>top)box(c,x+sign*r*(1.08+.09*Math.sin(t*17+k)),yy,1.6,35,'#ffec85')
        }
      }
      glow(c,x,y,58,gold);glint(c,x,y,30,'#ffffea');
      if(top){glow(c,x,top,67,gold);glint(c,x,top,41,'#fffd9b')}
    }
  }else for(const s of g.shots){
    const col=colors[s.kind];
    c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vx,-s.vy));c.scale(u,u);
    if(s.kind===8){
      glow(c,0,0,47,gold);ring(c,0,0,19,'#ff8215',4);disc(c,0,0,14,'#fff8ad');glint(c,0,0,30,'#fff')
    }else{
      const r=s.kind===7?5.7:s.kind>=3?2.65:3.45;
      glow(c,0,1,r*3.7,col,r*6.6);
      path(c,[-r,0,0,22,r,0,r,-6,0,-10,-r,-6],col);
      box(c,-r*.48,-6,r*.96,12,'#dcffff');
    }
    c.restore()
  }
  c.restore()
}
function drawDrop(c,d,u){
  const life=d.kind==='life',col=life?'#ff4368':'#ffc51d';
  c.save();c.translate(d.x,d.y);c.scale(u,u);
  glow(c,0,0,49+Math.sin(d.t*6)*5,col);
  const oct=[-10,-20,10,-20,20,-10,20,10,10,20,-10,20,-20,10,-20,-10];
  path(c,oct,'#060e30');path(c,oct.map(n=>n*.93),col);path(c,oct.map(n=>n*.81),life?'#631130':'#66320d');
  if(life){
    path(c,[-12,-6,-9,-9,-4,-9,0,-5,4,-9,9,-9,12,-6,12,0,0,12,-12,0],'#fff3fa');
    box(c,-2,-5,4,11,pink);box(c,-5,-2,10,4,pink)
  }else for(let i=0;i<2;i++)path(c,[-10,-3+10*i,0,-11+10*i,10,-3+10*i,10,2+10*i,0,-5+10*i,-10,2+10*i],'#fff3a4');
  glint(c,12,-13,6+Math.cos(d.t*9)*3,'#fff');c.restore()
}
function drawBoss(c,b,t){
  const {x,y,w}=b;
  glow(c,x,y,w*.65,'#6019ab',w*.31);
  sprite(c,'boss',x,y,w,w*.51);
  c.save();c.globalCompositeOperation='lighter';
  const dy=y+.05*w;
  glow(c,x,dy,w*(.095+.024*Math.cos(7*t)),'#ff391e');
  for(let k=-4;k<=4;k++){
    let q=k*.105;
    const f=.5+.5*Math.cos(k*.98-t*5);
    glow(c,x+q*w,y+(.5*q*q-.052)*w,w*.06*f,'#ff008d',w*.035*f);
  }
  if(b.flash>0)glow(c,x,y,w*.38,'#ff2a44',w*.17);
  if(b.next<.42)for(const s of [-1,0,1])glow(c,x+s*w*.235,y+w*.193,35,pink);
  c.restore()
}
function threats(c,g,t){
  for(const m of g.markers){
    c.save();c.strokeStyle='#ffad59ad';c.lineWidth=2;c.setLineDash([10,7]);
    c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.tx,g.p.y);c.stroke();c.restore();
    ring(c,m.tx,g.p.y,15+38*m.t,'#ffb439');
  }
  for(const l of g.lasers){
    let x=l.x,r=l.width/2,y=l.y,d=l.t>=1.24, col=d?'#ff3e58':'#ff1951';
    c.save();
    c.lineCap='round';
    for(let k=d?2:0;k>=0;k--){
      c.strokeStyle=d?['#fff1d9','#ff3156','#ff245a55'][k]:'#fc2758a1';
      c.lineWidth=d?[4,10,21][k]*g.u:2;
      c.beginPath();c.moveTo(l.source,y);c.lineTo(x,y+60);c.stroke()
    }
    box(c,x-r,y+60,2,800,col);box(c,x+r,y+60,2,800,col);
    if(d){
      const ray=c.createLinearGradient(x-r,0,x+r,0);
      ['#eb004555','#f80942ad','#ff3761ef','#ffbb86','#fffede','#ffbb86','#ff3761ef','#f80942ad','#eb004555'].forEach((v,i)=>ray.addColorStop(i/8,v));
      box(c,x-r,y+60,r*2,800,ray);
      for(let n=0;n<25;n++){
        const yy=y+60+(n*47+t*1010)%(800-y-60);
        box(c,x+Math.sin(n*31)*r*.92,yy,1+n%2,10+21*(n%3),'#ffe9b085');
      }
      c.globalCompositeOperation='lighter';
      glow(c,x,y+60,r*1.48,'#ff154d',56);glow(c,x,g.base,r,'#ff2048',43);
      glint(c,x,y+60,26,'#ffec97');
    }else{
      box(c,x-r,y+58,r*2,800,'rgba(255,33,66,'+(.08+.14*Math.abs(Math.sin(t*11)))+')');
      box(c,x-1,y+60,2,800,'#ff939a');
      label(c,x,617,'!','#ffb6a0',32)
    }
    c.beginPath();c.ellipse(x,y+60,r,10,0,0,tau);c.fillStyle=d?'#ff4264c9':'#750a42bd';c.fill();
    c.strokeStyle=d?'#ffdd91':'#ff3f64';c.lineWidth=2;c.stroke();
    glow(c,x,y+60,r*.85,'#ff294c',15);
    glow(c,l.source,y,50,pink);c.restore()
  }
  for(const h of g.hostile){
    if(h.t<0)continue;
    const {x,y,r}=h, col=h.kind==='red'?'#ff1840':h.kind==='violet'?'#e037ff':'#ff8219';
    if(h.curve){
      for(let i=7;i>=1;i--){
        const a=(h.t-i*.022)/h.flight;
        if(a<0)continue;
        const f=1-Math.pow(Math.max(0,1-a*1.48),2);
        const xx=h.x0+(h.tx-h.x0)*f+Math.sin(a*tau)*h.curve;
        const yy=h.y0+(g.p.y-h.y0)*a;
        disc(c,xx,yy,r*(.75-i*.075),'#ed41ff73')
      }
    }
    glow(c,x,y,r*2.22,col);disc(c,x,y,r+1.4,'#280620');disc(c,x,y,r,col);
    ring(c,x,y,r*.87,'#fff1e5',1.5);
    disc(c,x,y,r*.49,h.kind==='violet'?'#ffdcff':'#ffed9a')
  }
}
function baseDeck(c,g,t){
  const y=g.base,w=g.w;
  const grad=c.createLinearGradient(0,y-24,0,y+20);
  grad.addColorStop(0,'#00cdff00');grad.addColorStop(.53,'#3bf5ff9c');grad.addColorStop(.54,'#182b5f');grad.addColorStop(1,'#040a20');
  box(c,0,y-24,w,46,grad);box(c,0,y,w,2,'#9dffff');
  for(let x=0;x<w;x+=91){
    box(c,x,y+5,87,3,'#5377a4');box(c,x+14,y+11,68,5,'#193161');box(c,x+2,y+6,6,6,'#76dfff');
    if(x%182===0)glow(c,x,y,17,ice,11);
  }
  path(c,[w/2-84,800,w/2-61,774,w/2+61,774,w/2+84,800],'#52d9ff');
  path(c,[w/2-81,800,w/2-60,776,w/2+60,776,w/2+81,800],'#0b1e4c');
  label(c,w/2,794,'◆  大 本 营  ◆','#b7f5ff',14)
}
const stars=Array.from({length:175},()=>({x:Math.random(),y:Math.random(),k:Math.random(),v:Math.random()}));
function space(c,w,t,home){
  for(let i=0;i<stars.length;i++){
    let s=stars[i],x=s.x*w,y=(s.y*800+(home?0:17+s.v*96)*t)%800;
    c.globalAlpha=(home?.69:.65)*(.65+.35*Math.cos(t*2+i));
    const a=.7+s.k*1.65;
    if(i%15===0){
      glow(c,x,y,a*7,'#417cff');glint(c,x,y,a*3.3,'#d5f5ff')
    }else box(c,x,y,a,home?a:a*(1+s.v*1.12),i%4?'#afcaff':'#71aaff');
  }
  c.globalAlpha=1;
  if(home&&!reduced){
    for(let j=0;j<3;j++){
      let a=(t+j*3.2)%10;if(a>1.32)continue;
      let x=w*(.59-j*.09)-a*385,y=4+j*145+a*185;
      const g=c.createLinearGradient(x,y,x+105,y-51);
      g.addColorStop(0,'#b6faff');g.addColorStop(.14,'#229bff');g.addColorStop(1,'#0066ff00');
      c.globalAlpha=Math.sin(a*2.38);path(c,[x-1,y-1,x+105,y-51,x+2,y+1],g);glow(c,x,y,12,ice);
      c.globalAlpha=1;
    }
  }
}
// Small pixel clusters cool from a hot core to a broken ring of embers.
function explosion(c,a){
  const progress=a.t/.33;
  const r=a.r*(.37+Math.sin(progress*2.13)*.88);
  const step=Math.max(2,Math.round(r/11));
  c.save();c.translate(a.x,a.y);
  const palette=['#fffed7','#ffe760','#ff9a1d','#f74813','#882542'];
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
    const d=Math.hypot(i,j)/11;
    const noise=Math.sin(i*70+j*73)*.1+Math.sin(i*.76+j*1.25)*.08+Math.cos(i*.94-j*.41)*.13;
    const edge=d+noise;
    if(edge>1.08-progress*.22||edge<progress*1.23-.3)continue;
    const color=clamp(Math.floor((edge+progress*.61-.44)*5.6),0,4);
    box(c,i*step,j*step,step+.4,step+.4,palette[color])
  }
  c.restore()
}
class Effects {
  constructor(){this.dust=[];this.rings=[];this.words=[];this.shake=0;this.red=0}
  burst(x,y,n,col,force){
    this.rings.push({x,y,r:force/6,col,t:0,blast:n>=25 && force>=216});
    for(let i=0;i<n;i++){
      const a=Math.random()*tau,v=force*(.18+Math.random());
      this.dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*5,col:[col,'#fff2ac','#ffffff',col][i%4],life:.19+Math.random()*.36,t:0})
    }
  }
  event(e,g){
    const {type,x,y}=e;
    if(type==='kill'||type==='hurt'||type==='lost'||type==='won'){
      this.burst(x,y,type==='kill'?25:55,'#ff6710',type==='kill'?216:345);
      this.shake=type==='kill'?1.8:8;
      if(type==='hurt')this.red=.42
    }
    if(type==='spark')this.burst(x,y,4,'#ff9122',80);
    if(type==='heart'||type==='upgrade'||type==='bonus')this.burst(x,y,29,type==='heart'?pink:gold,194);
    let txt=type==='kill'?'+'+e.points:type==='heart'?'生命 +1':type==='bonus'?'+500':type==='hurt'?(e.leak?'漏防 −1':'中弹 −1'):'';
    if(txt)this.words.push({x:clamp(x,47,g.w-47),y:y-(type==='hurt'?43:6),txt,col:type==='hurt'?'#ff8799':type==='kill'?'#ffd64f':'#ffef91',t:0})
  }
  render(c,dt){
    for(const a of this.rings){
      const f=1-a.t/.33;
      c.globalAlpha=f;
      glow(c,a.x,a.y,a.r*1.9,a.col);ring(c,a.x,a.y,a.r*(1.6-f),a.col,4*f+1);
      if(a.blast)explosion(c,a);
      if(f>.47){
        disc(c,a.x,a.y,a.r*f*.67,'#fff0ac');glint(c,a.x,a.y,a.r*1.8*f,'#fff')
      }
      a.t+=dt;
    }
    for(const a of this.dust){
      c.globalAlpha=1-a.t/a.life;
      const r=a.r*c.globalAlpha;
      box(c,a.x-r*.5,a.y-r*.5,r,r,a.col);
      a.t+=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;
    }
    for(const a of this.words){
      c.globalAlpha=Math.min(1,(.84-a.t)*2.2);
      label(c,a.x,a.y-a.t*60,a.txt,a.col,a.txt.startsWith('+')?16:21);a.t+=dt;
    }
    this.dust=this.dust.filter(a=>a.t<a.life);this.words=this.words.filter(a=>a.t<.84);this.rings=this.rings.filter(a=>a.t<.33);
    this.shake=Math.max(0,this.shake-dt*30);this.red=Math.max(0,this.red-dt*1.62);
    c.globalAlpha=1;
    if(this.red>0){
      c.globalAlpha=this.red;c.strokeStyle='#ff254f';c.lineWidth=32;
      c.strokeRect(0,0,gameState.w,800);c.globalAlpha=1;
    }
  }
}
function frame(c,g,t,dt,fx){
  c.save();
  if(fx.shake>0&&!reduced && dt>0)c.translate(Math.sin(t*185)*fx.shake,Math.cos(t*157)*fx.shake);
  space(c,g.w,t,false);
  baseDeck(c,g,t);
  if(g.boss && g.mode!=='won')drawBoss(c,g.boss,t);
  for(const e of g.enemies){
    const w=e.r*2.27;
    glow(c,e.x,e.y-e.r*.72,e.r*.68,e.heavy?'#d626ff':'#ff361a',e.r);
    sprite(c,e.heavy?'heavy':'red',e.x,e.y,w,w*(e.heavy?.95:.87));
    if(e.charge>0){glow(c,e.x,e.y+e.r*.8,28,pink);glint(c,e.x,e.y+e.r*.8,12,'#fff')}
    if(e.flash>0)glow(c,e.x,e.y,e.r,'#ffffff');
    if(e.heavy && e.hp<e.max){box(c,e.x-20,e.y-e.r-9,40,3,'#372452');box(c,e.x-20,e.y-e.r-9,40*e.hp/e.max,3,'#ef96ff')}
    if(e.y>565){
      const y=g.base-4;
      path(c,[e.x-14,y,e.x+14,y,e.x,y-14],'#ff345c');
      glow(c,e.x,y,25,pink)
    }
  }
  if(g.mode!=='lost')drawShots(c,g,t);
  for(const d of g.drops)drawDrop(c,d,g.u);
  if(g.mode!=='lost')hero(c,g,t);
  fx.render(c,dt);
  threats(c,g,t);
  c.restore()
}
