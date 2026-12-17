'use strict';
(()=>{
const $=i=>document.getElementById(i), song=$('song'),ctx=$('game').getContext('2d',{alpha:false})
const minimalMotion=matchMedia('(prefers-reduced-motion: reduce)')
ctx.scale(1.25,1.25)
const {G,M,W,clamp,ease,notes,lv,names,num}=Rhythm
const pics={}, stage=Rhythm.Stage(ctx,pics),{bg,txt,monkey,flower,stars,glow,box,headline,line,dot}=stage
const put=(id,value)=>{let el=$(id);if(el.textContent!==value)el.textContent=value}
let mode='home',judge=null,paused=false,ended=false,loaded=false,signal={level:0,raw:0,mode:'D',calibrated:false},history=[],smoothed=0,lost=false,last=0,shown=false,pressed=false,round=0
function warn(msg=''){put('msg',msg);$('msg').hidden=!msg}
function device(){
 let on=SeatPad.ready,live=SeatPad.connected
 put('connect',live?'设备设置':'连接坐垫')
 $('challenge').classList.toggle('isready',on)
 put('goHint',on?'已校准  ·  10 组命中 6 组通关':live?'先完成校准，再开始挑战':'先用 USB 或蓝牙连接坐垫')
 $('device').classList.toggle('on',live)
 put('status',on?(SeatPad.mode==='D'?'手按开关  ·  已就绪':'连续压力  ·  已就绪'):live?'已连接  ·  待校准':'未连接设备')
}
function setup(){if((mode==='challenge'||mode==='follow')&&!paused&&!ended)pause(true);SeatPad.open()}
function home(){
 round++;song.pause();judge=null;mode='home';ended=paused=lost=false;history=[];shown=false
 $('home').hidden=false;$('player').hidden=$('pauseMask').hidden=true;$('device').hidden=false;$('rules').hidden=true;put('guideBtn','玩法说明');$('guideBtn').setAttribute('aria-expanded','false')
 document.body.classList.remove('playing');warn();device();$('game').parentNode.parentNode.scrollTop=0;$('home').parentNode.scrollTop=0
}
function playUI(){
 $('home').hidden=true;$('player').hidden=false;$('device').hidden=mode!=='monitor'
 document.body.classList.add('playing');$('pauseMask').hidden=true
 $('mute').hidden=$('smallMute').hidden=mode==='monitor';$('pause').hidden=false
 put('smallPause',mode==='monitor'?'连接设置':'暂停')
 $('game').parentNode.parentNode.scrollTop=0;$('home').parentNode.scrollTop=0
 warn()
}
function pause(state,why='已暂停'){
 if(mode==='home')return
 if(mode==='monitor'){setup();return}
 if(ended){start(mode);return}
 if(!state&&judge&&!SeatPad.ready){setup();return}
 if(!state&&judge&&(pressed||signal.level>.4)){put('why','请先松开，再继续');return}
 paused=state
 if(state){
   judge?.cancel(song.currentTime);song.pause();put('why',why)
 }else playSong(round)
 $('pauseMask').hidden=!state;put('pause',state?'继续':'暂停');put('smallPause',state?'继续':'暂停')
 put('resume',judge&&!SeatPad.ready?'重新连接':'继续')
 if(state){
   const off=judge&&!SeatPad.ready
   put('pause',off?'重新连接':'继续')
   put('tip',off?'信号已中断，请重新连接并校准。':'已暂停，放松一下。')
 }
}
function playSong(r){
 if(song.error)song.load()
 song.play().catch(()=>{
   if(r!==round||paused)return
   pause(true,song.error?'音乐加载失败，点继续重试':'音频未启动，请点继续')
 })
}
song.addEventListener('error',()=>{
 if(!ended&&!paused&&['follow','challenge'].includes(mode))pause(true,'音乐加载失败，点继续重试')
})
song.addEventListener('pause',()=>{
 if(song.paused&&!ended&&!song.ended&&!paused&&['follow','challenge'].includes(mode))pause(true)
})
function updateMode(){
 put('playMode',judge?'设备挑战  /  '+(SeatPad.mode==='D'?'手按开关':'连续压力'):'动画跟练  /  不计分')
 put('playHelp',judge?(SeatPad.mode==='D'?'听到轻提就用手按住，听到放松就松手。':'花朵跟随坐垫信号开合。按画面提示轻提、放松。')+'命中 6 组就能通关。':'花合时轻轻向上提，花开时彻底放松。保持自然呼吸，不必追赶错过的节拍。')
}
function start(kind){
 if(kind==='challenge'&&!SeatPad.ready)return setup()
 if(kind==='challenge'&&(pressed||signal.level>.4)){if(ended)home();warn('请先松开垫子，等信号回落后再开始。');$('msg').scrollIntoView({block:'nearest'});return}
 let r=++round
 mode=kind;paused=ended=lost=false;judge=kind==='challenge'?new Judge(notes):null
 playUI()
 updateMode()
 put('pause','暂停');put('tip','');put('playTitle','准备起飞')
 $('stats').innerHTML='<div>剩余时间<b id="time">02:00</b></div><div>'+(judge?'命中':'当前组')+'<b id="count">00</b></div><div>'+(judge?'连击':'节拍')+'<b id="bpm">—</b></div>'
 song.currentTime=0;playSong(r)
}
function monitor(){
 mode='monitor';history=[];shown=SeatPad.connected;lost=false;playUI()
 put('playTitle','菊花开合');put('pause','连接设置')
 $('stats').innerHTML='<div>当前状态<b id="source" style="font-weight:700;font-size:23px;line-height:1.85;font-family:inherit">—</b></div><div>信号<b id="reading">—</b></div>'
}
function monitorFrame(t){
 let on=SeatPad.connected,cal=SeatPad.ready,sw=signal.mode==='D',wait=lost&&!on,
  sim=ease((t%7-1)/.8)*(1-ease((t%7-3)/1.2)),v=on?smoothed:wait?0:sim,
  tag=wait?'信号中断':!on?'动画示范':sw?'实时开关':cal?'相对压力':'原始读数',
  val=wait?'—':!on?'示范':sw?(signal.raw?'按下':'松开'):cal?Math.round(signal.level*100)+'%':String(signal.raw)
 if(!wait&&!on){history.push(sim);if(history.length>200)history.shift()}
 if(wait)history=[]
 bg(1,t);stars(t,1,v*.35);box(0,0,720,1280,'#06122466')
 headline('菊花开合',135,64,W)
 txt(tag+(on&&!cal?'   /   未校准':''),360,224,28,M,'center',4)
 flower(360,548,220,v,t)
 box(72,860,576,205,'#07132cea',20,'#7aabc570',1.5)
 txt(on?(sw?'薄膜开关':'连续压力片'):'演示曲线',101,902,24,W,'left')
 txt(val,615,902,29,G,'right')
 for(let i=0;i<4;i++)line(102,944+29*i,618,944+29*i,'#5f95cf48',1.2)
 ctx.beginPath();for(let i=0;i<history.length;i++)ctx.lineTo(618-516*(history.length-1-i)/200,1031-history[i]*86)
 ctx.lineWidth=3.6;ctx.strokeStyle=M;ctx.stroke()
 if(history.length)dot(618,1031-history.at(-1)*86,6,G)
 txt(on?'受压信号不能代表肌肉收缩':wait?'请重新连接设备':'未连接设备  ·  自动演示',360,1111,23,W,'center',4)
 put('source',tag);put('reading',val);put('playMode',on?'设备已连接  /  仅在本机显示':'信号观察')
 put('tip',on?(cal?'信号已就绪，可回首页挑战。':'仅查看读数，校准后可挑战。'):wait?'连接中断，已停止显示。':'当前为动画示范。')
 put('playHelp',on?(sw?'这块垫子只有按下和松开两种状态。可放在桌上，用手按下看花合，松手看花开。':cal?'花瓣开合跟随相对变化。百分比以刚才校准的两次变化为参照，不代表肌力。':'当前按原始读数显示花朵。请在连接设置中完成校准。'):'可以先看花朵怎样开合。接入设备后，这里会显示实时读数和变化曲线。')
}
function lobby(t){
 bg(2,t);stars(t,2,.46);monkey(346+12*Math.sin(t*.77),604+16*Math.sin(t*2),628,t,.82,-.09+.036*Math.cos(t))
 flower(544,702,101,.57*ease((t%6-1)*1.8)*(1-ease((t%6-2.9)*1.15)),t)
 txt('程序猿白瑞    /    工位音游',360,151,27,G,'center',5)
 txt('提肛小白     /     提肛达人     /     提肛狂魔',360,1078,26,W,'center',5)
}
function tick(ms){
 requestAnimationFrame(tick)
 if(ms-last<(mode==='home'?30:15)||document.hidden||paused||!loaded)return
 let dt=Math.min(.2,(ms-last)/1000);last=ms
 let t=ms/1000
 smoothed+=(signal.level-smoothed)*(1-Math.exp(-dt*14))
 if(mode==='home'){lobby(minimalMotion.matches?0:t);return}
 if(mode==='monitor'){monitorFrame(t);return}
 t=Math.min(song.currentTime,119.999);let k=t<40?0:t<80?1:2
 judge?.step(t);stage.render(t,{judge,level:smoothed,mode:signal.mode})
 let left=ended?0:Math.ceil(120-t),i=notes.findIndex(n=>t<n[1])
 put('time',num(Math.floor(left/60))+':'+num(left%60));put('count',num(judge?judge.hits:i<0?10:i+1));put('bpm',judge?num(judge.combo):[90,120,150][k])
 put('playTitle',t>=112?(judge?judge.passed?'挑战通关':'挑战结束':'跟练结束'):lv[k])
 put('tip',t>=112?(judge?'命中 '+judge.hits+' 组，最佳连击 '+judge.best+' 组':'两分钟结束，好好休息。'):judge&&t-judge.at<1.55?judge.message:t<8?'坐稳，准备出发':t>=72&&t<77.3?'临时加会，休息一下':i>=0&&t>=notes[i][0]?(judge&&signal.mode==='D'?'手指按住':'轻轻上提'):(judge&&signal.mode==='D'?'松开手指':'放松，正常呼吸'))
}
$('follow').onclick=()=>start('follow');$('challenge').onclick=()=>start('challenge')
$('monitor').onclick=monitor;$('connect').onclick=setup;$('guideBtn').onclick=()=>{$('rules').hidden=!$('rules').hidden;$('guideBtn').setAttribute('aria-expanded',String(!$('rules').hidden));put('guideBtn',$('rules').hidden?'玩法说明':'收起说明');if(!$('rules').hidden)$('rules').scrollIntoView({block:'nearest'})}
$('pause').onclick=$('smallPause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false)
$('quit').onclick=$('return').onclick=$('smallHome').onclick=home
$('mute').onclick=$('smallMute').onclick=()=>{song.muted=!song.muted;for(let id of ['mute','smallMute'])put(id,song.muted?'打开声音':'静音')}
song.onended=()=>{ended=true;put('pause','再来一次');put('smallPause','再来一次')}
addEventListener('seat-level',e=>{signal=e.detail;if(mode==='monitor'&&SeatPad.connected){history.push(signal.level);if(history.length>200)history.shift()}})
addEventListener('seat-status',e=>{
 let {ready,connected}=e.detail;warn()
 if(connected){shown=true;lost=false}else if(shown)lost=true
 history=[];smoothed=0
 if(!ready){pressed=false;if(mode==='challenge'&&!ended)pause(true,'设备信号已暂停，请重新校准')}
 else if(paused&&judge){updateMode();put('resume','继续');put('pause','继续');put('tip','已重新校准，可以继续。');put('why','设备已就绪')}
 device()
})
addEventListener('seat-input',e=>{pressed=e.detail.down;if(mode==='challenge'&&SeatPad.ready&&!paused&&!ended&&!song.paused)judge.input(song.currentTime,pressed)})
addEventListener('keydown',e=>{
 if(SeatPad.isOpen||e.repeat)return
 if(e.key==='Escape'&&mode!=='home'){if(mode==='monitor'||paused||ended)home();else pause(true);return}
 if(e.code==='Space'&&!e.target.closest('button,a')&&['follow','challenge'].includes(mode)){e.preventDefault();pause(!paused)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['follow','challenge'].includes(mode)&&!ended)pause(true)},true)
device()
if(new URLSearchParams(location.search).get('connect')==='1')setup()
$('retry').onclick=()=>location.reload()
Promise.all(['hero','space','city','sky'].map(async name=>{
 for(let attempt=0;attempt<3;attempt++){
   const im=new Image()
   im.src=name+'.webp'+(attempt?'?retry='+attempt:'')
   try{
     await im.decode()
     pics[name]=im
     return
   }catch(error){
     if(attempt===2)throw error
     put('loadText','正在重新加载赛道…')
     await new Promise(resolve=>setTimeout(resolve,attempt?900:300))
   }
 }
})).then(()=>{
 loaded=true
 document.body.dataset.status='ok'
 $('loader').hidden=true
 for(const id of ['follow','challenge','monitor'])$(id).disabled=false
 requestAnimationFrame(tick)
}).catch(()=>{
 put('loadText','赛道加载失败，请检查网络。')
 $('retry').hidden=false
})
})()
