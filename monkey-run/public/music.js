/* JungleMusic — original "Banana Punch" loop + arcade cues.
 * Synthesize one short mono sample per instrument and transpose when scheduled.
 * No remote resources or microphone access. */
(() => {
  'use strict';
  const TAU = Math.PI*2;
  const sin = x => Math.sin(TAU*x);
  const exp = x => Math.exp(-x);
  const samples = new Map(), playing = new Set();
  let ctx, out, timer = null, next = 0, step = 0, pace = 0;
  let wanted = false, muted = false, waking = null, muteVersion = 0;

  // Duration, MIDI root, waveform. p is accumulated phase in cycles.
  const voices = {
    bar: [.55,74,(t,p) => .079*(sin(p)*exp(8*t)+.32*sin(3.99*p)*exp(34*t)+.11*sin(2*p)*exp(22*t))],
    pluck: [.4,62,(t,p) => .039*exp(11*t)*(sin(p)+.5*sin(2*p)+.18*sin(3*p))],
    bass: [.55,38,(t,p) => .095*exp(6*t)*(sin(p)+.60*sin(2*p)+.23*sin(3*p)*exp(12*t))],
    pipe: [.36,74,(t,p,n) => {
      const q=p-.85*(1-exp(43*t))+.073*sin(5.8*t);
      return .066*(sin(q)+.17*sin(2*q)+.08*n)*Math.min(1,35*t)*exp(3.8*t);
    }],
    drum: [.32,43,(t,p,n) => .116*(sin(p+1.08*(1-exp(65*t)))*exp(16*t)+.29*n*exp(106*t))],
    tap: [.16,62,(t,p,n) => .051*(sin(p)*exp(36*t)+.28*sin(1.71*p)*exp(54*t)+.48*n*exp(90*t))],
    seed: [.105,60,(t,p,n) => .032*n*exp(34*t)],
    blip: [.18,72,(t,p) => .13*exp(21*t)*(sin(p)+.29*sin(2*p))],
    bell: [.46,81,(t,p) => .134*exp(8*t)*(sin(p)+.26*sin(2*p)*exp(12*t)+.11*sin(3.04*p)*exp(12*t))],
    jump: [.235,64,(t,p) => {
      const q=p*(.8+8*t-15*t*t);
      return .172*exp(8*t)*(sin(q)+.25*sin(2*q));
    }],
    bonk: [.53,50,(t,p,n) => {
      const q=p*.4+9*(1-exp(24*t))+.44*sin(8*t);
      return .179*exp(7*t)*(sin(q)+.36*sin(2*q))+.11*n*exp(19*t);
    }]
  };
  function sample(key) {
    if(samples.has(key)) return samples.get(key);
    const [duration,root,tone] = voices[key];
    const sr = ctx.sampleRate, hz = 440*2**((root-69)/12);
    const buf = ctx.createBuffer(1,Math.ceil(duration*sr),sr), y = buf.getChannelData(0);
    let seed=3321, prev=0, soft=0;
    for(let i=0;i<y.length;i++) {
      const t=i/sr;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=seed/2147483648-1;
      soft=.55*soft+.45*x;
      y[i]=tone(t,hz*t,key==='seed' ? .5*(x-prev) : soft)*Math.min(1,t/.003,(duration-t)/.035);
      prev=x;
    }
    samples.set(key,buf);
    return buf;
  }
  function note(key,pitch,time,amp=1,sfx=false) {
    const s=ctx.createBufferSource(), g=ctx.createGain();
    s.buffer=sample(key);
    s.playbackRate.value=2**((pitch-voices[key][1])/12);
    g.gain.value=amp;
    s.connect(g); g.connect(out);
    const item={s,g,sfx,time};
    playing.add(item);
    s.onended=()=>{playing.delete(item);s.disconnect();g.disconnect();};
    s.start(time);
  }
  function cut(all) {
    if(!ctx)return;
    const now=ctx.currentTime;
    for(const item of playing) {
      if(!all&&item.sfx)continue;
      const g=item.g.gain;
      g.setValueAtTime(item.time>now?0:g.value,now);
      g.linearRampToValueAtTime(0,now+.012);
      item.s.stop(now+.015);
      playing.delete(item);
    }
  }
  // Sixteen bars. Melody passes from the wood bars to the flute and back.
  const hook=[74,74,81,74,84,81,77,81], answer=[74,74,81,74,86,84,81,77];
  const skip=[74,0,81,74,0,81,77,81], flip=[86,84,81,77,74,0,69,72];
  const phrases=[hook,answer,skip,flip,hook,answer,hook,flip,
    [77,77,84,77,86,84,81,84],[77,77,84,77,89,86,84,81],skip,flip,
    hook,answer,[86,0,84,81,77,81,77,72],flip];
  const chords={D:[38,62,65,69],G:[31,58,62,67],B:[34,58,62,65],A:[33,60,64,69]};
  function arrange(i,t,dt) {
    const bar=(i>>4)%16, k=i%16, c=chords['DGBADGADBGDABGAD'[bar]];
    const hit=(v,n,a=1,d=0)=>note(v,n,t+d*dt,a);
    if(k%4===0)hit('drum',41,k===0?1.36:1.02);
    if(k===2||k===14)hit('bass',c[0]+12,.85);
    if(bar%4===3&&k>=13)hit('tap',59+k,.8);
    if(k%4===1&&pace>.5)hit('seed',66,.55);
    if(k===4 || k===12)hit('tap',k===4?58:62);
    if(k===7 || (k===14&&bar%4===3))hit('drum',55,.52);
    if(!(k%2))hit('seed',60,k%4 ? .92 : .48);
    if(k===15 && bar%2)hit('seed',64,.54);
    if(k===0 || k===6 || k===10)hit('bass',c[0]+(k===6?7:0),k===0?1:.8);
    if(k===3||k===11) {
      hit('pluck',c[1]); hit('pluck',c[2],.86,.08); hit('pluck',c[3],.76,.16);
    }
    if(k%2===0) {
      const n=phrases[bar][k/2];
      if(n){
       hit(bar%4===2?'pipe':'bar',n,k%4 ? .94 : 1.18);
       if(bar%4===1&&k%4===0)hit('pipe',n-12,.61);
      }
      else if(k===4||k===12)hit('bar',c[3],.48);
    }
  }
  function tick() {
    if(!wanted||muted||ctx.state!=='running')return;
    const now=ctx.currentTime, dt=15/(156+34*pace);
    if(next<now)next=now+.016; // no backlog after background throttling
    while(next<now+.155) {
      arrange(step,next,dt);
      next+=dt*(step%2 ? .98 : 1.02);
      step=(step+1)%256;
    }
  }
  function sync() {
    if(ctx&&wanted&&!muted) {
      if(timer===null){next=ctx.currentTime+.02;timer=setInterval(tick,32);}
      tick();
    } else if(timer!==null){clearInterval(timer);timer=null;}
  }
  function unlock() {
    try {
      if(!ctx) {
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio({latencyHint:'interactive'});
        out=ctx.createGain(); out.gain.value=.91; out.connect(ctx.destination);
      }
      if(ctx.state!=='running'&&!waking) {
        waking=ctx.resume().then(sync).catch(()=>{}).finally(()=>{waking=null;});
      }
      sync();
      return waking;
    } catch {} // still playable without sound
  }
  function play(){wanted=true;if(!muted)unlock();}
  function pause(){wanted=false;sync();cut(false);}
  function setMuted(on){
    muted=!!on;
    if(muted){muteVersion++;sync();cut(true);}
    else if(wanted)unlock();
  }
  function setPace(x){pace=Math.min(1,Math.max(0,Number(x)||0));}
  const cues={
    jump:['jump',0,64], banana:['bell',.056,81,86],
    score:['blip',.069,74,78,81], crash:['bonk',0,50],
    start:['blip',.079,69,74,78,81],high:['bell',.094,74,78,81,86,90],
    button:['blip',0,70]
  };
  function cue(name){
    if(muted||!ctx||ctx.state!=='running'||playing.size>72)return;
    const [key,gap,...notes]=cues[name], start=ctx.currentTime+.005;
    notes.forEach((n,i)=>note(key,n,start+i*gap,name==='button' ? .65 : 1,true));
  }
  function fx(name){
    if(muted||!Object.prototype.hasOwnProperty.call(cues,name))return;
    if(!ctx||ctx.state!=='running'){
      const pending=unlock();
      if(pending){
        // Keep the first cue when audio unlocks asynchronously. Drop stale input.
        const version=muteVersion, when=Date.now();
        pending.then(()=>{if(version===muteVersion&&Date.now()-when<250)cue(name);});
        return;
      }
    }
    cue(name);
  }
  window.JungleMusic=Object.freeze({unlock,play,pause,fx,setPace,setMuted});
})();
