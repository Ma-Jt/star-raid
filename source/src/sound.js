class ArcadeAudio {
  constructor(){this.enabled=true; this.beat=0; this.next=0}
  init(){
    if(!this.enabled)return;
    try{
      if(!this.ac){
        const C=window.AudioContext||window.webkitAudioContext;
        const a=this.ac=new C();
        this.bus=a.createGain();this.bus.gain.value=.43;
        this.bus.connect(a.destination);
        this.noise=a.createBuffer(1,a.sampleRate*.8,a.sampleRate);
        let f=this.noise.getChannelData(0),last=0;
        for(let i=0;i<f.length;i++){last=(last+Math.random()*.64-.32)*.84;f[i]=last}
      }
      if(this.ac.state==='suspended')this.ac.resume().catch(()=>{});
    }catch{}
  }
  toggle(){
    this.enabled=!this.enabled;
    if(this.enabled)this.init();
    if(this.bus)this.bus.gain.setTargetAtTime(this.enabled?.43:0,this.ac.currentTime,.013);
    this.sound('ui');
  }
  tone(f,end,duration,gain,type='sine',delay=0){
    if(!this.ac||!this.enabled)return;
    const a=this.ac,now=a.currentTime+delay,env=a.createGain();
    const osc=type==='noise'?a.createBufferSource():a.createOscillator();
    if(type==='noise')osc.buffer=this.noise;
    else{osc.type=type;osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(end,now+duration)}
    env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(gain,now+.007);
    env.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(env);env.connect(this.bus);osc.start(now);osc.stop(now+duration+.01);
  }
  sound(type){
    switch(type){
      case 'ui':this.tone(660,880,.095,.1,'triangle');break;
      case 'start':case 'upgrade':case 'won':case 'heart':
        (type==='heart'?[740,988]:type==='won'?[330,440,554,659,880,1109,1318]:[440,660,880,1320]).forEach((f,i)=>this.tone(f,f,.36,.135,'triangle',i*.073));break;
      case 'fire':this.tone(970,258,.1,.036,'triangle');break;
      case 'enemyfire':case 'salvo':this.tone(460,95,.36,.078,'sawtooth');break;
      case 'kill':this.tone(0,0,.29,.36,'noise');this.tone(150,36,.25,.18);break;
      case 'lost':case 'hurt':this.tone(0,0,.48,.46,'noise');this.tone(227,44,.52,.24,'triangle');break;
      case 'summon': for(let i=0;i<3;i++)this.tone(250,470,.46,.13,'sawtooth',i*.45);break;
    }
  }
  music(boss){
    if(!this.ac||!this.enabled)return;
    const now=this.ac.currentTime;
    if(now<this.next)return;
    const k=this.beat++,root=(boss?[110,110,103.83,82.41]:[110,87.31,130.81,98])[Math.floor(k/16)%4];
    if(k%2===0)this.tone(root,root,.29,.092,'triangle');
    if(k%4===0)this.tone(155,38,.18,.16);
    if(k%8===4)this.tone(1,1,.17,.09,'noise');
    if(k%4===2)this.tone(1,1,.052,.044,'noise');
    const f=root*[2,3,4,6,4,3,6,4][k%8];
    if(k%4!==0)this.tone(f,f,.23,.039,'triangle');
    this.next=now+(boss?.112:.138);
  }
}
