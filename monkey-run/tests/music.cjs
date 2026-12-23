// node tests/music.cjs. Offline deterministic Web Audio scheduler and PCM check.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync(require.resolve('../public/music.js'),'utf8');
function harness(rate=48000,suspended=false) {
  let now=0, instances=0;
  const events=[], clocks=new Set();
  class Audio {
    constructor(){this.sampleRate=rate; this.state=suspended?'suspended':'running'; instances++;}
    async resume(){await Promise.resolve();this.state='running';}
    get currentTime(){return now;}
    createBuffer(ch,n,sr){
      assert.equal(ch,1);assert.equal(sr,rate);
      const data=new Float32Array(n);
      return {data,getChannelData:()=>data};
    }
    createGain(){
      return {gain:{
        value:1,
        setValueAtTime(v,t){this.value=v;assert.ok(t>=now);},
        linearRampToValueAtTime(v,t){this.to=v;assert.ok(t>now);}
      },connect(){},disconnect(){}};
    }
    createBufferSource(){
      return {
        connect(g){this.g=g;},playbackRate:{},disconnect(){this.ended=true;},
        start(t){
          assert.ok(t>=now);
          this.startAt=t;
          this.level=this.g.gain.value;
          this.stopAt=t+this.buffer.data.length/(rate*this.playbackRate.value);
          events.push(this);
        },
        stop(t){assert.ok(!this.ended);this.stopped=true;this.stopAt=t;}
      };
    }
  }
  const window={AudioContext:Audio};
  vm.runInNewContext(source,{window,
    setInterval(fn,dt){assert.equal(dt,32); clocks.add(fn);return fn;},
    clearInterval(fn){clocks.delete(fn);}
  });
  function advance(duration,hop=.032){
    const final=now+duration;
    while(now<final) {
      now=Math.min(now+hop,final);
      for(const n of events)if(!n.ended && n.stopAt<=now)n.onended();
      clocks.forEach(fn=>fn());
    }
  }
  function render(duration){
    const mix=new Float32Array(rate*duration);
    for(const e of events){
      const data=e.buffer.data, playback=e.playbackRate.value;
      assert.ok(Math.abs(data[0])<.0001&&Math.abs(data.at(-1))<.0001);
      assert.ok(playback>.1&&playback<4);
      let offset=Math.round(rate*e.startAt);
      for(let k=0, f=0; f<data.length-1&&offset<mix.length;offset++,k++,f=k*playback) {
        let j=f|0;
        mix[offset]+=e.level*(data[j]+(data[j+1]-data[j])*(f-j))*.91;
      }
    }
    let peak=0,sq=0,longest=0,quiet=0;
    for(const x of mix) {
      peak=Math.max(peak,Math.abs(x));
      sq+=x*x;
      quiet=Math.abs(x)<.0008 ? quiet+1 : 0;
      longest=Math.max(longest,quiet);
    }
    return {peak,rms:Math.sqrt(sq/mix.length),silence:longest/rate};
  }
  return {m:window.JungleMusic,events,clocks,advance,render,instances:()=>instances};
}
const window={};
vm.runInNewContext(source,{window});
window.JungleMusic.play();
window.JungleMusic.fx('jump');
window.JungleMusic.pause();
let base;
for(const pace of [0,.5,1]){
  const {m,events,clocks,instances,advance,render}=harness(pace===0?44100:48000);
  assert.equal(instances(),0);
  m.unlock();m.setPace(pace);m.play();m.play();m.unlock();
  assert.equal(instances(),1);
  assert.equal(clocks.size,1);
  advance(40);
  const metrics=render(40);
  console.log({pace,events:events.length,...metrics});
  assert.ok(metrics.peak<.65 && metrics.rms>.012 && metrics.rms<.115 && metrics.silence<.2);
  if(pace===0)base=events.length;
  if(pace===1)assert.ok(events.length>=1.19*base);
  m.pause();m.pause();
  assert.equal(clocks.size,0);
  assert.ok(events.every(e=>e.ended||e.stopped));
  const n=events.length;
  m.setMuted(true);m.play();m.fx('jump');advance(1);
  assert.equal(n,events.length);assert.equal(clocks.size,0);
  m.setMuted(false);advance(.2);
  assert.ok(events.length>n);
  let prev=events.length;
  advance(30,30);
  assert.ok(events.length-prev<10);
  m.pause();
}
{
  const {m,events,render,advance}=harness();
  m.play();
  for(const name of ['button','start','jump','banana','score','high','crash']){
    const n=events.length;
    m.fx(name);
    assert.ok(events.length>n,name);
    advance(.51);
  }
  const mix=render(3);
  console.log('game mix',mix);
  assert.ok(mix.peak<.9&&mix.peak>.1);
  m.fx('high');m.pause();
  assert.ok(!events.at(-1).stopped);
  m.setMuted(true);
  assert.ok(events.every(e=>e.ended||e.stopped));
}
(async()=>{
  const {m,events}=harness(44100,true);
  const ready=m.unlock();m.fx('banana');
  assert.equal(events.length,0);await ready;
  assert.equal(events.length,2);
  const stale=harness(44100,true);
  const wake=stale.m.unlock();stale.m.fx('jump');
  stale.m.setMuted(true);stale.m.setMuted(false);
  await wake;assert.equal(stale.events.length,0);
  console.log('Music and effects passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
