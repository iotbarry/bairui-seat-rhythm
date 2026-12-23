(() => {
'use strict';
const $=id=>document.getElementById(id),ctx=id=>$(id).getContext('2d'),c=ctx('world'),set=(id,v)=>{const n=$(id);if(n.textContent!==String(v))n.textContent=String(v)};
const {pens,star,crate,stump,banana,monkey}=Art, music=JungleMusic,pad=MonkeyPad;
const load=k=>{try{return Number(localStorage.getItem('monkey.'+k))||0}catch{return 0}};
const save=(k,v)=>{try{localStorage.setItem('monkey.'+k,String(v))}catch{}};
let record=load('best'), muted=!!load('muted'),landscape,clock=0,travel=0,effects=[],lastTime=performance.now(),ended=0,frame=0,preview=0,heldKey='',finger=null,keyEnd=0,strength=0,toastTimer=0,linkState='',graph=[],lastGraph=0;
const sim=new Runner(onEvent),settings=$('settings'),bar=$('bar');
for(let i=0;i<18;i++)bar.append(document.createElement('i'));
const cols=Array.from(bar.children);
const fill=(n,d)=>String(n).padStart(d,'0');
function logo(){
  const canvas=$('logo'),c=canvas.getContext('2d',{willReadFrequently:true});
  c.save();c.clearRect(0,0,300,76);
  c.font='700 56px "HarmonyOS Sans SC","Microsoft YaHei UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
  for(let i=0;i<4;i++){
    c.save();c.translate(60+60*i,[38,34,34,38][i]);c.transform(1,[-.07,-.02,.01,.05][i],-.10,1,0,0);
    c.fillText('小猿快跑'[i],0,0,56);c.restore()
  }
  let img=c.getImageData(0,0,300,76),pts=[];
  for(let k=0;k<img.data.length;k+=4)if(img.data[k+3]>101)pts.push([(k/4)%300,Math.floor(k/1200)]);
  c.clearRect(0,0,300,76);
  for(const [b,y,col] of [[4,6,'#112731'],[4,2,'#112731'],[3,4,'#8e3a25'],[2,3,'#db6323'],[2,0,'#582825']]){
    c.fillStyle=col;for(const [u,v] of pts)c.fillRect(u-b,v+y-b,1+b*2,1+b*2)
  }
  for(const [u,v] of pts){c.fillStyle=v<16?'#fffee5':v<32?'#fff8bd':v<43?'#ffe073':v<53?'#ffcd37':'#ffb321';c.fillRect(u,v,1,1)}
  for(const [u,v,n] of [[24,25,6],[11,42,3],[278,14,4],[287,37,7],[156,4,2]]){
    star(c,u,v,n+2,'#67302a');star(c,u,v,n+1,'#ffe359');star(c,u,v,n-1,'#fffdeb')
  }
  c.restore()
}
function resize(){
  let r=$('stage').getBoundingClientRect(),ratio=r.width/Math.max(1,r.height);
  let h=Math.round(Math.min(560,Math.max(259,315/ratio,Math.min(335,620/ratio)))),w=Math.max(280,Math.round(h*ratio));
  if(w===sim.w&&h===sim.h&&landscape)return;
  sim.view(w,h);$('world').width=w;$('world').height=h;c.imageSmoothingEnabled=false;
  landscape=Jungle(w,h,sim.g)
}
function toast(v,ms=1750){
  set('toast',v);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
function burst(x,y,col,n,k=1){
  for(let i=0;i<n;i++){
    let a=Math.random()*Math.PI*2,v=30+Math.random()*80;
    effects.push({x,y,col,dx:Math.cos(a)*v*k-33,dy:Math.sin(a)*v*k-23,age:0,end:.19+.26*Math.random()})
  }
}
function onEvent(type,x,y){
  if(type==='land'){burst(x,y-4,'#efe990',5,.43);return}
  music.fx(type);
  if(type==='jump'){burst(x-12,y-4,'#fff7c9',8,.6)}
  if(type==='banana'){burst(x,y,'#fff78f',7,.76)}
  if(type==='score'){
    burst(x,y,'#bcff8f',6);effects.push({x:x+8,y:y-23,label:'+10',age:0,end:.5,dx:-12,dy:-58});
    if(sim.passed%10===0){music.fx('high');toast('连续越过 '+sim.passed+' 个障碍！',1200)}
  }
  if(type==='crash'){
    ended=performance.now();music.pause();burst(x,y-21,'#ffd750',17);
    const pb=sim.points>record;
    if(pb){record=sim.points;save('best',record)}
    set('overline',pb?'刷新最高分！':'本局得分');set('result',sim.points+' 分');set('summary','跳过 '+sim.passed+' 个障碍　·　摘到 '+sim.fruit+' 根香蕉');
    set('resume','再跑一次');update();
    setTimeout(()=>{if(sim.state==='over'){$('sheet').hidden=false;if(pb)music.fx('high')}},450)
  }
}
function update(){
  const home=sim.state==='home',run=sim.state==='run',pause=sim.state==='pause',ready=pad.status.state==='ready';
  $('welcome').hidden=!home;$('pause').hidden=!run;$('points').hidden=home;$('sheet').hidden=!pause&&!(sim.state==='over'&&performance.now()-ended>440);
  $('device').classList.toggle('on',ready);
  set('deviceText',ready?((pad.status.kind==='usb'?'USB':'蓝牙')+' 已连'):'连接坐垫');
  set('record',record);
  const t=$('tips').children;
  t[0].textContent=ready?'夹紧起跳，松开复位':'空格 / 点击跳跃';
  t[2].textContent=home?(ready?'也可空格起跳':'跳木箱，摘香蕉'):run?(ready?'坐垫压力联动':'松开后再跳'):'随时再来一局';
  if(Brow.active){t[0].textContent='皱眉起跳';t[2].textContent='松眉后再跳'}
  document.body.dataset.scene=sim.state
}
Brow.bind({
 prepare(){pause('调整摄像头后继续')},
 disconnect(){pad.disconnect()},
 play(){unlock();cleanKeys();if(sim.state==='pause')resume();else start(false);update()},
 frame(level,down,changed){if(changed&&down&&sim.state==='run')sim.jump()},
 lost(){pause('未看到正脸，请放松眉头、对准镜头后继续')},
 stop(reason){pause(reason||'已关闭摄像头');update()}
});
function unlock(){music.unlock()}
function start(leap){
  unlock();effects=[];travel=0;ended=0;lastTime=performance.now();sim.start(leap);$('toast').hidden=true;music.setPace(0);music.play();music.fx('start');update()
}
function pause(reason='跳过 '+sim.passed+' 个障碍　·　摘到 '+sim.fruit+' 根香蕉'){
  if(sim.state!=='run')return;
  sim.state='pause';music.pause();set('overline','休息一下');set('result','已暂停');set('summary',reason);set('resume','继续跑');update()
}
function resume(){
  if(sim.state==='over'){start(false);return}
  if(sim.state==='pause'){sim.state='run';music.play();lastTime=performance.now();update()}
}
function home(){if(Brow.active)Brow.stop();sim.reset();effects=[];music.pause();update()}
function press(isPad){
  if(Brow.open||settings.open||document.hidden)return;
  if(!isPad){unlock();keyEnd=performance.now()+230}
  if(sim.state==='home')start(true);
  else if(sim.state==='run')sim.jump();
  else if(sim.state==='over'&&performance.now()-ended>820)start(true);
  else if(sim.state==='pause'&&!isPad)resume()
}
function cleanKeys(){finger=null;heldKey='';keyEnd=0}
function command(e){
  const aliases={' ':'Space',Spacebar:'Space',w:'KeyW',W:'KeyW',p:'KeyP',P:'KeyP',Up:'ArrowUp',Esc:'Escape'};
  return aliases[e.key]||({32:'Space',38:'ArrowUp',87:'KeyW',80:'KeyP',27:'Escape'})[e.keyCode]||e.code||e.key
}
function audioState(){
  music.setMuted(muted);$('audio').setAttribute('aria-label',muted?'打开声音':'关闭声音');
  $('wave').setAttribute('d',muted?'M15 8L22 16M22 8L15 16':'M15 8Q19 12 15 16 M18 5Q25 12 18 19')
}
$('start').onclick=()=>start(false);
$('resume').onclick=resume;$('pause').onclick=()=>pause();$('home').onclick=home;
$('audio').onclick=()=>{unlock();muted=!muted;save('muted',Number(muted));audioState();if(!muted)music.fx('button')};
addEventListener('keydown',e=>{
  if(Brow.open||settings.open||e.altKey||e.ctrlKey||e.metaKey)return;
  const code=command(e);
  if(['Space','ArrowUp','KeyW'].includes(code)){
    e.preventDefault();if(!e.repeat&&!heldKey){heldKey=code;press(false)}
  }else if(!e.repeat&&['KeyP','Escape'].includes(code)){e.preventDefault();if(sim.state==='pause')resume();else pause()}
});
addEventListener('keyup',e=>{if(command(e)===heldKey)heldKey=''});
$('machine').addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,nav,#sheet,header')||finger!==null)return;
  finger=e.pointerId;press(false)
});
for(let ev of ['pointerup','pointercancel'])addEventListener(ev,e=>{if(finger===e.pointerId)finger=null});
addEventListener('blur',()=>{cleanKeys();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cleanKeys();pause()}});
addEventListener('pad-jump',()=>{
  if(settings.open){preview=performance.now();return}
  press(true)
});
function hud(now,dt){
  const s=pad.status,live=s.state==='ready';
  const target=Brow.active?Brow.level:live?Linkage.strength(s):((heldKey||finger!==null||keyEnd>now)?1:0);
  strength+=(target-strength)*(1-Math.exp(-dt*(target>strength?32:16)));
  if(Math.abs(strength-target)<.006)strength=target;
  let pct=Math.round(100*strength),on=Brow.active?Brow.down:live?s.active:strength>.47;
  set('action',on?'夹紧':'放松');set('bloom',strength>.64?'夹紧':strength>.12?'微合':'绽放');
  $('live').classList.toggle('lit',on);set('power',pct);bar.setAttribute('aria-valuenow',pct);
  for(let i=0;i<18;i++){
    const lit=i<Math.round(strength*18);
    if(lit!==cols[i]._lit){cols[i]._lit=lit;cols[i].style.background=lit?(i<10?'#68efad':i<15?'#f6dc53':'#ff8850'):''}
  }
  set('source',Brow.active?'皱眉模拟':live?s.mode==='digital'?'开关信号':'坐垫压力':s.state==='calibrating'?'校准中':'按键演示');
  set('hint',Brow.active?'表情幅度 · 非肌力':live?'仅供游戏 · 非肌力':'按住夹紧 · 松开展开');
  if(frame%2===0||frame<4){Linkage.desk(ctx('desk'),strength,clock);Linkage.flower(ctx('flower'),strength,clock)}
}
function draw(now,dt){
  const {w,g,x,y,distance,state}=sim,home=state==='home',run=state==='run',dead=state==='over';
  if(state!=='pause')clock+=dt;
  if(run)travel=distance;
  const t=clock;
  landscape(c,t,travel);
    if(run){
     c.save();c.lineWidth=1.5;
     for(let i=0;i<18;i++){
       const xx=w-((travel*(1.1+(i%5)*.22)+i*83)%(w+70)),yy=g*(.15+(i*37%71)/100);
       c.strokeStyle=i%3?'#fffcc944':'#c6fdff80';
       c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+10+(i%5)*7+sim.pace*15,yy);c.stroke()
     }
     c.restore()
    }
  const {r,e,p}=pens(c);
  function fruit(x,y,i){
    let a=i+t*3.2;banana(c,x,y+2*Math.sin(a),.11*Math.cos(a),1.05);
    if(Math.sin(a*1.4)>.52)star(c,Math.round(x-5),Math.round(y-8),2,'#fffcb0')
  }
  if(home){
    let box=w*.68;
    if(w>=425){stump(c,w*.901,g)}
    crate(c,box,g);
    for(let i=-1;i<2;i++)fruit(box+i*Math.min(40,w*.09),g-(i===0?82:66),i);
  }else for(const o of sim.chunks){
    if(o.x>w+90)continue;
    if(o.kind==='box')crate(c,o.x,g);else if(o.kind==='pair'){crate(c,o.x-19,g);crate(c,o.x+19,g)}else stump(c,o.x,g);
    for(const b of o.fruit)if(!b.taken)fruit(o.x+b.offset,g-b.height,o.id+b.offset*.1);
    if(run&&(o.x-x)/sim.speed<.65&&(o.x-x)/sim.speed>.255&&y<4){
      let X=Math.round(o.x),Y=Math.round(g-78);p('#ffea61',[X-8,Y,X,Y-9,X+8,Y,X+4,Y,X+4,Y+6,X-4,Y+6,X-4,Y],'#202637',2)
    }
  }
  const px=home?Math.max(69,Math.round(w*.213)):x;
  e(px-3,g,24-y*.11,3,'#14452b8c');
  c.save();c.translate(px,Math.round(g-y));
  if(home){const size=Math.min(1.35,w/335+.2);c.scale(size,size)}
  if(dead){for(let i=0;i<3;i++)star(c,Math.round(20*Math.cos(t*5+i*2)),Math.round(-71+5*Math.sin(t*5+i*2)),3,'#ffea50')}
  monkey(c,t,dead?'hit':home?'idle':y>0?'air':'run',home?t*3:distance*.063);
  c.restore();
  if(run&&!y&&frame%6===0)burst(x-14,g-4,'#ffedb9',1,.36);
  for(let b of effects){
    if(state!=='pause'){b.age+=dt;b.x+=dt*b.dx;b.y+=dt*b.dy;if(!b.label)b.dy+=dt*200}
    c.globalAlpha=Math.max(0,1-b.age/b.end);
    if(b.label){c.font='900 16px Consolas,monospace';c.lineWidth=3;c.strokeStyle='#212538';c.strokeText(b.label,b.x,b.y);c.fillStyle='#fffd94';c.fillText(b.label,b.x,b.y)}
    else star(c,Math.round(b.x),Math.round(b.y),Math.floor(c.globalAlpha*3),b.col)
  }
  c.globalAlpha=1;effects=effects.filter(p=>p.age<p.end);
  set('count',fill(sim.fruit,2));set('points',fill(sim.points,4));hud(now,dt);
}
let pending='',busy=false,attempt=0;
function connection(force=false){
  const s=pad.status,ready=s.state==='ready',cal=s.state==='calibrating',loading=s.state==='connecting'||busy;
  if(!force&&linkState===s.state)return;
  let old=linkState;linkState=s.state;
  $('online').hidden=!ready&&!cal;$('choices').hidden=ready||cal;
  $('reset').disabled=cal;$('usb').disabled=$('ble').disabled=$('confirm').disabled=loading;
  $('done').disabled=loading||cal;
  let message=s.mode==='auto'?'已连接，当前识别压力'+(s.direction<0?'减小':'增大')+'。':'已连接，可以试按。';
  if(s.mode==='auto'&&s.baseline>=4060)message='基准接近满格，已设为减压起跳。如果刚才用手按住了，请松开后重新校准。';
  if(s.mode==='digital')message='开关从 0 变为 1 时起跳，回到 0 后可以再按。';
  if(!busy||ready||cal)set('msg',ready?message:s.state==='off'?'现有工位音游板即可使用，无需重刷。':s.message);
  if((old==='ready'||old==='calibrating')&&s.state==='error'){pause('坐垫连接中断，可重连或用空格继续');if(!settings.open)toast('坐垫连接中断')}
  if(ready&&old!=='ready'&&!settings.open)toast('坐垫已连接');
  update()
}
function displayGraph(now){
  if(now-lastGraph<32)return;lastGraph=now;
  const s=pad.status,a=ctx('graph'),{r,l}=pens(a);a.clearRect(0,0,480,80);
  set('pressure','压力 '+(s.raw??'—'));set('base','基准 '+(s.baseline??'—'));set('toggle','开关 '+(s.digital??'—'));
  for(let i=0;i<80;i+=19)r(0,i,480,1,'#1a3941');
  if(s.raw==null){graph=[];return}
  graph.push(s.raw);if(graph.length>160)graph.shift();
  if(s.state==='ready'&&s.mode!=='digital'){
    const dir=s.mode==='auto'?s.direction:s.mode==='fall'?-1:1;
    const trip=s.baseline+dir*s.threshold;
    r(0,77-trip*.018,480,2,'#ffa33b');
    if(trip>4095||trip<0)set('msg','这个方向的变化空间不足，换个方向或调小数值。');
    else if(now-preview<650)set('msg','收到一次起跳，松开后可以再按。');
    else if(preview){preview=0;connection(true)}
  }
  l('#91ffbb',2.5,graph.flatMap((v,i)=>[480-(graph.length-i)*3,77-v*.018]));
}
$('device').onclick=()=>{if(Brow.active)Brow.stop();
  unlock();music.fx('button');pause();cleanKeys();graph=[];settings.showModal();connection(true)
};
function done(){if(!busy&&pad.status.state!=='connecting'){settings.close();$('picker').hidden=true;pending='';$('device').blur()}}
settings.addEventListener('cancel',e=>{e.preventDefault();done()});
$('close').onclick=$('done').onclick=done;
async function connect(kind,id){
  if(busy)return;
  const stamp=++attempt;busy=true;pending='';$('picker').hidden=true;connection(true);
  set('msg',kind==='usb'?'正在查找 USB 坐垫…':'正在查找 BaiRui-Seat…');
  let tip;
  try{
    if(window.pywebview?.api&&!id){
      const devices=await pad.list(kind);
      if(!devices.length)throw Error(kind==='usb'?'没有发现开发板，请检查 USB 数据线。':'没有发现 BaiRui-Seat，请检查供电和蓝牙。');
      if(devices.length>1){
        pending=kind;$('ports').replaceChildren(...devices.map(d=>new Option(d.name,d.id)));
        $('picker').hidden=false;tip='请选择自己的坐垫。';return
      }
      id=devices[0].id
    }
    set('msg','连接中，请保持放松…');await pad.connect(kind,id);
  }catch(e){tip=e.message||'连接失败，请重试。'}
  finally{if(stamp===attempt){busy=false;connection(true);if(tip)set('msg',tip)}}
}
$('usb').onclick=()=>connect('usb');$('ble').onclick=()=>connect('ble');
$('confirm').onclick=()=>connect(pending,$('ports').value);
$('reset').onclick=()=>pad.calibrate();$('disconnect').onclick=()=>pad.disconnect();
function config(){
  const mode=$('mode').value,threshold=Number($('sensitivity').value);
  pad.configure({mode,threshold});set('diff',threshold);$('tune').hidden=mode==='digital';
  set('explain',mode==='digital'?'开关只有按下和松开两种状态，不区分轻重。':'数值越小越灵敏。力度条约三分之二处触发起跳。');connection(true)
}
$('mode').onchange=$('sensitivity').oninput=config;
addEventListener('pad-status',()=>connection());
function tick(now){
  let dt=Math.min(.32,Math.max(0,(now-lastTime)/1000));lastTime=now;frame++;
  if(sim.state==='run'){let left=dt;while(left>0){const step=Math.min(1/120,left);sim.step(step);left-=step}music.setPace(sim.pace)}
  draw(now,dt);if(settings.open)displayGraph(now);requestAnimationFrame(tick)
}
banana(ctx('fruit'),13,13,0,1.05);logo();audioState();resize();update();connection(true);
new ResizeObserver(resize).observe($('stage'));document.fonts.ready.then(logo);
draw(lastTime,0);document.body.dataset.status='ok';requestAnimationFrame(tick)
})();
