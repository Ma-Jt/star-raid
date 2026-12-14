const $=id=>document.getElementById(id);
const fleet=$('fleet'), audio=new ArcadeAudio();
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const input={axis:0,x:null,slow:false},held=new Set();
let gameState=null,fx=null,scene=null,clock=0,acc=0,newsUntil=0,ended=0,drag=null;
let modal='',preview=null,guideLevel=0,screenW=1400,high=0,prevFocus=null;
const pad=(n,size=6)=>String(n).padStart(size,'0');
const setText=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
const icon=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>';
const action=(name,text,primary=false)=>'<button data-action="'+name+'" class="'+(primary?'accent':'')+'">'+text+'</button>';
try{high=Number(localStorage.getItem('starraid.high'))||0;audio.enabled=localStorage.getItem('starraid.mute')!=='1'}catch{}
$('brand').appendChild($('title'));
function clearInput(){held.clear();input.axis=0;input.slow=false;input.x=null;drag=null}
function home(){
  hidePanel();gameState=null;fx=null;ended=0;
  document.body.dataset.screen='home';setText('record',pad(high));
  $('warning').style.opacity=0;$('news').style.opacity=0;
  resize();
}
function resize(){
  const w=innerWidth,h=innerHeight;
  screenW=clamp(w/h*800,375,1810);
  const scale=Math.min(devicePixelRatio||1,2,2048/w,1536/h);
  if(scene)scene.scale.resize(Math.round(w*scale),Math.round(h*scale));
  if(gameState){
    const g=gameState,old=g.w;
    if(Math.abs(old-screenW)>1){
      const f=screenW/old;
      if(!modal&&!ended&&Math.abs(f-1)>.18)pause();
      const reframed=new Sortie(screenW);
      const ratio=reframed.u/g.u;
      g.u=reframed.u;g.top=reframed.top;g.w=screenW;
      for(const o of [g.p,...g.enemies,...g.drops,...g.shots,...g.hostile,...g.markers,...g.lasers]){
        for(const k of ['x','x0','tx','source','width','vx','curve','aim'])if(o[k]!=null)o[k]*=f;
        if(o.r)o.r*=ratio;
      }
      if(g.boss){g.boss.w=g.bossW;g.boss.x=g.w/2;if(g.boss.gap)g.boss.gap*=f}
      fx=new Effects();clearInput()
    }
  }
}
function start(){
  audio.init();hidePanel();resize();
  document.body.dataset.screen='play';
  gameState=new Sortie(screenW);fx=new Effects();acc=0;ended=0;newsUntil=0;
  audio.sound('start');updateHud(true);
}
function summon(){
  if(!gameState||modal||ended)return;
  gameState.summon();newsUntil=0;updateHud(true);
}
function remember(){
  if(gameState && gameState.score>high){
    high=gameState.score;
    try{localStorage.setItem('starraid.high',String(high))}catch{}
  }
}
function hidePanel(){
  $('overlay').hidden=true;modal='';preview=null;clearInput();
  for(const id of ['home','hud','options'])$(id).inert=false;
  if(prevFocus && prevFocus.isConnected)prevFocus.focus({preventScroll:true});
  prevFocus=null
}
function showPanel(page,kicker,title,body,buttons,canClose=true){
  if(!modal)prevFocus=document.activeElement;
  modal=page;clearInput();$('dismiss').hidden=!canClose;
  setText('dialogTitle',title);setText('kicker',kicker);
  $('content').innerHTML=body;$('actions').innerHTML=buttons;
  for(const id of ['home','hud','options'])$(id).inert=true;
  $('overlay').hidden=false;$('panel').scrollTop=0;
  $('actions').querySelector('button').focus({preventScroll:true})
}
function back(){
  if(modal==='result')home();else hidePanel()
}
function help(){
  showPanel('help','FLIGHT MANUAL','玩法说明',
    '<div class="manual"><div><b>左右移动</b><span>用 ← → 或 A / D 移动，按住 Shift 慢移。也可以在战区按住鼠标或用手指左右拖动。</span></div>'+
    '<div><b>守卫基地</b><span>战机自动开火。开局有 <em>5 条命</em>，座舱亮点中弹或每漏过一架敌机都会扣 1 条命。</span></div>'+
    '<div><b>拾取补给</b><span>移到道具下方接住它。<em>红心</em>加 1 条命，<strong>金色双箭头</strong>升级武器。漏接没有惩罚。</span></div>'+
    '<div><b>决战飞碟</b><span>随时点击右侧的召唤按钮或按 B。穿过弹幕空隙，避开红色光束预警区，击毁飞碟即可获胜。</span></div>'+
    '<div><b>快捷键</b><span>空格 / P 暂停，M 切换声音，F 全屏。</span></div></div>',
    action('back','返回')+action('start','开始游戏',true))
}
function guide(){
  showPanel('guide','WEAPON ARCHIVE','武器图鉴',
    '<canvas id="demo" width="800" height="376"></canvas><div id="tabs">'+
    gear.map((_,i)=>'<button data-level="'+i+'" aria-label="'+(i?'第 '+i+' 档':'初始')+'">'+(i||'初始')+'</button>').join('')+
    '</div><h3 id="gearName"></h3><p id="gearDesc"></p><div class="rating" id="rating"></div>',
    action('back','返回')+action('start','开始游戏',true));
  selectGear(0);
}
function selectGear(i){
  guideLevel=i;preview=new Sortie(800,()=>.5);preview.level=i;preview.enemies=[];
  preview.p.y=293;preview.u=1.36;preview.top=-44;
  for(let k=0;k<52;k++)previewFrame(STEP);
  document.querySelectorAll('[data-level]').forEach(el=>{el.classList.toggle('selected',Number(el.dataset.level)===i);el.setAttribute('aria-pressed',Number(el.dataset.level)===i)});
  setText('gearName',(i?'LV.'+i:'初始')+'  ·  '+gear[i][0]);setText('gearDesc',gear[i][2]);setText('rating',gear[i][1])
}
function previewFrame(dt){
  preview.time+=dt;preview.fire(dt);preview.shotsStep(dt);preview.events.length=0;
}
function pause(){
  if(!gameState||ended)return;
  if(modal==='pause'){hidePanel();return}
  if(modal)return;
  const g=gameState;
  showPanel('pause','PAUSED','战斗暂停',
    '<h3><strong>'+(g.level?'LV.'+g.level:'初始')+' · '+gear[g.level][0]+'</strong></h3>'+
    '<p>'+gear[g.level][1]+'</p><p>按方向键或拖动战机左右移动<br>'+(g.boss?'避开敌弹，让座舱亮点穿过空隙':'红心增加生命，金色双箭头升级武器')+'</p>'+
    '<div class="links" style="width:100%;gap:10px"><button data-action="sound" id="pauseSound" style="font-size:14px"></button><button data-action="full" style="font-size:14px">'+icon('full')+'切换全屏</button></div>',
    action('back','继续战斗',true)+action('home','返回主页'));
  syncSound();
}
function result(){
  const g=gameState,won=g.mode==='won';
  remember();
  showPanel('result',won?'MISSION COMPLETE':'GAME OVER',won?'守卫成功':'防线失守',
    '<p>'+(won?'灭世之眼已被击毁，额外获得 <strong>10,000 分</strong>':g.reason)+'</p>'+
    '<div class="stats"><div>得分<b>'+pad(g.score)+'</b></div><div>击落<b>'+(g.kills+Number(won))+'</b></div><div>武器<b>LV.'+g.level+'</b></div></div>'+
    '<p>最高分　<strong>'+pad(high)+'</strong></p>',action('start','再来一局',true)+action('home','返回主页'),false);
}
function updateHud(force=false){
  const g=gameState,b=g.boss;
  if(force||$('hearts').dataset.n!=g.lives){
    $('hearts').dataset.n=g.lives;
    $('hearts').setAttribute('aria-label',g.lives+' 条命');
    $('hearts').innerHTML=Array.from({length:5},(_,i)=>i<g.lives?icon('heart'):'<svg class="empty"><use href="#heart"/></svg>').join('')+(g.lives>5?' +'+(g.lives-5):'')
  }
  if(force||$('lv').dataset.n!=g.level){
    $('lv').dataset.n=g.level;
    setText('lv',g.level?'LV.'+g.level:'初始');
    setText('weaponName',gear[g.level][0]);
    $('segments').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<g.level?'filled':'')+'"></i>').join('');
    $('weapon').classList.toggle('max',g.level===6);$('summon').classList.toggle('ready',g.level===6)
  }
  setText('score',pad(g.score));setText('waveNo',pad(g.wave,2));
  $('hp').hidden=!b;$('wave').hidden=!!b;$('summon').hidden=!!b;
  if(b){
    const pct=Math.ceil(b.hp/b.max*100);
    $('bar').style.width=b.hp/b.max*100+'%';
    setText('percent',pct+'%');setText('pattern',attacks[b.phase]||'入侵中');
  }
  $('warning').style.opacity=b&&b.t<1.65?1:0;
  $('news').style.opacity=g.time<newsUntil?1:0
}
function syncSound(){
  const msg=audio.enabled?'关闭声音':'开启声音';
  $('sound').innerHTML=icon(audio.enabled?'speaker':'silent');$('sound').title=msg+' (M)';$('sound').setAttribute('aria-label',msg);
  if($('pauseSound'))$('pauseSound').innerHTML=icon(audio.enabled?'speaker':'silent')+msg
}
function mute(){
  audio.toggle();syncSound();
  try{localStorage.setItem('starraid.mute',audio.enabled?'0':'1')}catch{}
}
function full(){
  const doc=document.documentElement;
  try{
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else if(doc.requestFullscreen)doc.requestFullscreen().catch(()=>{});
    else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
    else if(doc.webkitRequestFullscreen)doc.webkitRequestFullscreen();
  }catch{}
}
function fullStatus(){
  const enabled=document.fullscreenElement||document.webkitFullscreenElement;
  $('fullscreen').innerHTML=icon(enabled?'small':'full');
  $('fullscreen').title=enabled?'退出全屏 (F)':'全屏 (F)';$('fullscreen').setAttribute('aria-label',$('fullscreen').title)
}
function onEvent(e){
  const g=gameState;
  fx.event(e,g);audio.sound(e.type);
  if(e.type==='upgrade'){
    const i=e.level;newsUntil=g.time+(i===6?4.3:2.9);
    const n=$('news');n.classList.toggle('gold',i===6);
    n.firstElementChild.textContent=i===6?'已达终极形态 · 双极激光炮就绪':'武器升级  LV.'+i+'  ·  '+gear[i][0];
    n.lastElementChild.textContent=gear[i][1];
  }
  if(e.type==='won'||e.type==='lost'){ended=.001;newsUntil=0;remember()}
}
function run(dt){
  if(modal)return;
  clock+=dt;
  const g=gameState;
  if(!g)return;
  if(ended){
    const before=ended;ended+=dt;
    if(g.mode==='won'&&Math.floor(ended*11)!==Math.floor(before*11)&&ended<1.12){
      fx.burst(g.boss.x+g.range(-.42,.42)*g.boss.w,g.boss.y+g.range(-.17,.17)*g.boss.w,38,g.random()>.5?pink:gold,310);audio.sound('kill')
    }
    if(ended>(g.mode==='won'?1.55:.92))result();
    return;
  }
  audio.music(!!g.boss);
  acc+=dt;
  while(acc>=STEP && !ended){
    g.step(STEP,input);
    for(const e of g.events)onEvent(e);
    g.events.length=0;acc-=STEP;
  }
  updateHud();remember()
}
const actions={start,back,home,sound:mute,full,help,guide,play:start,pause,summon,fullscreen:full,dismiss:back};
document.addEventListener('click',ev=>{
  if(ev.target===$('overlay') && modal!=='result'){back();return}
  const el=ev.target.closest('button');if(!el)return;
  audio.init();
  if(el.dataset.level!=null){selectGear(Number(el.dataset.level));audio.sound('ui');return}
  const name=el.dataset.action||el.dataset.page||el.id;
  if(actions[name]){
    if(!['play','start','sound','summon'].includes(name))audio.sound('ui');
    actions[name]()
  }
});
function axis(){
  input.axis=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'));
  input.slow=held.has('ShiftLeft')||held.has('ShiftRight')
}
window.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
  const k=ev.code;
  if(k==='Tab')return;
  if(ev.repeat && ['KeyP','KeyM','KeyB','KeyF','Escape','Enter','Space'].includes(k)){ev.preventDefault();return}
  if(k==='KeyM'){mute();return}if(k==='KeyF'){full();return}
  if(modal){
    if(k==='Escape'||(modal==='pause'&&(k==='KeyP'||k==='Space'))){ev.preventDefault();back()}
    else if(modal==='guide'&&['ArrowLeft','ArrowRight'].includes(k)){ev.preventDefault();selectGear((guideLevel+(k==='ArrowRight'?1:6))%7)}
    return
  }
  if(!gameState){
    if((k==='Enter'||k==='Space')&&document.activeElement.tagName!=='BUTTON'){ev.preventDefault();start()}
    return
  }
  if(ended)return;
  if(['Space','KeyP','Escape'].includes(k)){ev.preventDefault();pause();return}
  if(k==='KeyB'){ev.preventDefault();summon();return}
  if(['ArrowRight','ArrowLeft','KeyA','KeyD','ShiftLeft','ShiftRight'].includes(k)){
    ev.preventDefault();held.add(k);if(!k.startsWith('Shift'))input.x=null;axis()
  }
});
window.addEventListener('keyup',ev=>{held.delete(ev.code);axis()});
const view=$('view');
function target(ev){input.x=ev.clientX/innerWidth*gameState.w}
view.addEventListener('pointerdown',ev=>{
  if(!gameState||modal||ended||!ev.isPrimary||ev.button!==0)return;
  ev.preventDefault();audio.init();view.setPointerCapture(ev.pointerId);drag=ev.pointerId;target(ev)
});
view.addEventListener('pointermove',ev=>{if(ev.pointerId===drag&&gameState&&!modal)target(ev)});
view.addEventListener('lostpointercapture',()=>{drag=null});
view.addEventListener('contextmenu',e=>e.preventDefault());
function suspend(){clearInput();if(gameState&&!modal&&!ended)pause()}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('resize',resize);
document.addEventListener('fullscreenchange',fullStatus);
document.addEventListener('webkitfullscreenchange',fullStatus);
class Flight extends Phaser.Scene {
  constructor(){super('flight')}
  create(){
    scene=this;resize();
    this.game.events.on(Phaser.Core.Events.POST_RENDER,()=>{
      const c=this.game.canvas.getContext('2d');
      c.save();c.setTransform(c.canvas.width/screenW,0,0,c.canvas.height/800,0,0);
      c.imageSmoothingEnabled=true;
      if(gameState)frame(c,gameState,clock,this.dt||0,fx);
      else space(c,screenW,reduced?0:clock,true);
      c.restore()
    })
  }
  update(_,ms){
    const dt=Math.min(.075,ms*.001);
    this.dt=modal?0:dt;
    run(dt);
    if(preview&&modal==='guide'){
      const c=$('demo').getContext('2d');
      c.clearRect(0,0,800,376);
      if(!reduced)previewFrame(dt);
      drawShots(c,preview,preview.time);hero(c,preview,preview.time)
    }
  }
}
syncSound();home();
const engine=new Phaser.Game({
  type:Phaser.CANVAS,parent:'view',width:innerWidth,height:innerHeight,transparent:true,banner:false,
  scene:Flight,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false,gamepad:false},
  scale:{mode:Phaser.Scale.NONE,autoRound:true},fps:{target:60,smoothStep:false}
});
