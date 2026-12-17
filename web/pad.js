/* BaiRui-Seat, accepts only the BR1 stream. All readings stay in this window. */
(() => {
  'use strict';
  const host=document.createElement('div'), root=host.attachShadow({mode:'open'});
  host.id='seat-panel';
  root.innerHTML='<style>'+
  ':host{all:initial} *{box-sizing:border-box} [hidden]{display:none!important} '+
  'dialog{color-scheme:dark;padding:0;width:min(455px,95vw);max-width:95vw;max-height:94vh;max-height:94dvh;border:1px solid #486280;border-radius:23px;outline:0;overflow:auto;color:#f7faff;background:radial-gradient(ellipse at 106% -12%,#13536a,transparent 43%),linear-gradient(150deg,#102443,#09152c 55%,#071228);box-shadow:0 20px 75px #0009;font:14px/1.5 "Microsoft YaHei UI","PingFang SC",sans-serif;scrollbar-width:thin;overscroll-behavior:contain}'+
  'dialog::backdrop{background:#030819ca;backdrop-filter:blur(7px)} section{padding:23px} header,.row{display:flex;align-items:center;justify-content:space-between;gap:9px}h2{font-size:25px;line-height:1.35;margin:3px 0 12px}header{margin-bottom:4px}small{font-size:11px;color:#f4cd87;letter-spacing:2px;font-weight:bold}'+
  'button,select{font:inherit;color:#effbff;font-weight:bold;line-height:1.4;padding:11px 9px;background:#173155;border:1px solid #335578;border-radius:12px;cursor:pointer;flex:1;min-width:0;touch-action:manipulation}button:focus-visible,select:focus-visible{outline:2px solid white;outline-offset:2px}button:not(:disabled):hover{filter:brightness(1.18)}button:disabled{opacity:.42;cursor:default}#x{background:none;font-size:23px;line-height:1;border:none;padding:5px;flex:none;width:34px}.go{color:#052332;background:#80eedf;border-color:transparent}.alt{color:#fde2af;background:#302738;border-color:#756247}'+
  'p{margin:10px 0;font-size:13px;color:#bacee3} nav{display:flex;background:#07142b;border-radius:12px;padding:4px;margin-bottom:10px}nav button{background:none;border:0;color:#acbdd4;font-size:13px;padding:8px 3px}nav [aria-pressed=true]{background:#204461;color:#92ffea;border-radius:9px}'+
  '#msg{color:#fad592;font-size:13px;overflow-wrap:anywhere;line-height:1.55;min-height:21px}#status{color:#96b5d1;font-size:12px}#status.valid, #msg.valid{color:#78edda}#monitor{position:relative;background:#061226bf;border-radius:13px;border:1px solid #23425e;padding:12px 14px;margin:13px 0}#monitor .row{align-items:baseline}#val{color:#8cf5df;font:700 21px/1.35 Consolas,monospace}#desc{color:#adc7df;font-size:12px} canvas{display:block;width:100%;height:64px;margin-top:5px}'+
  '#guide{font-weight:bold;color:#f1f8ff;font-size:16px}#load{height:3px;margin:9px 0;overflow:hidden;border-radius:4px;background:#21405d}#fill{height:100%;width:0;background:#ffd78b}footer{margin-top:13px;font-size:12px;color:#97b2cd;text-align:center}#choices{margin:10px 0}#choices select{flex:3}#actions{margin-top:14px}'+
  '@media(max-height:660px),(max-width:380px){section{padding:13px 15px}canvas{height:45px}button{font-size:13px;padding:9px 5px}#monitor{margin:9px 0}h2{margin-bottom:7px;font-size:23px}p{font-size:12px}#guide{font-size:14px}}'+
  '#support{margin:0 0 10px;color:#f8dcaf}a{color:#93fce3;text-underline-offset:3px}button:disabled{opacity:.6}'+
  '</style><dialog aria-labelledby="h"><section>'+
  '<header><div><small>✦　BAIRUI · SEAT</small><h2 id="h">连接坐垫</h2></div><button id="x" aria-label="关闭">×</button></header>'+
  '<nav><button id="D">薄膜开关 · 手按</button><button id="A">连续压力 · 试验</button></nav>'+
  '<p id="help"></p><p id="support" hidden></p><div id="connect" class="row"><button class="go" id="usb">USB 串口连接</button><button id="ble">蓝牙连接</button></div>'+
  '<div class="row" id="live" hidden><b id="kind"></b><button class="alt" id="off" style="flex:none;padding:7px 12px">断开</button></div>'+
  '<div id="monitor"><div class="row"><span id="status">未连接</span><span id="desc"></span><span id="val">—</span></div><canvas width="740" height="135" aria-label="最近四秒信号"></canvas></div>'+
  '<div id="guide"></div><div id="load"><div id="fill"></div></div><div id="msg" role="status"></div>'+
  '<div id="actions" class="row"><button class="go" id="begin" disabled>开始校准</button><button id="back">返回</button></div>'+
  '<footer>仅作游戏输入 · 不能判定提肛动作或力度<br><a href="./downloads/">接线图、固件与 Windows 版下载</a></footer></section></dialog>';
  const $=id=>root.getElementById(id), panel=root.querySelector('dialog'), ctx=root.querySelector('canvas').getContext('2d');
  const now=()=>performance.now(), fire=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}));
  const service='6e400001-b5a3-f393-e0a9-e50e24dcca9e', tx='6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  let mode='D', link=null, busy=false, raw=null, current=null, cal=null, pressed=false, armed=false, streak=0, held=0, trip=0;
  const canUSB=!!navigator.serial?.requestPort, canBLE=!!navigator.bluetooth?.requestDevice;
  const unavailable=!isSecureContext?'请从 HTTPS 安全网址打开此页。':!canUSB&&!canBLE?'此浏览器不支持设备连接。可直接跟练，或用电脑上的 Chrome、Edge 打开此页。':!canUSB?'当前浏览器只支持蓝牙。USB 串口可在电脑上的 Chrome 或 Edge 中使用。':!canBLE?'当前浏览器只支持 USB 串口。连接蓝牙可试用 Windows 版。':'';
  $('support').textContent=unavailable;
  let history=[], drawAt=0;
  function tip(message,ok=false) {
    $('msg').textContent=message;
    $('msg').classList.toggle('valid',ok);
  }
  function update() {
    const active=!!link, connected=active&&raw!==null, ready=!!cal;
    for(const m of ['D','A']) $(m).setAttribute('aria-pressed',String(m===mode));
    $('help').textContent=mode==='D'?'这款薄膜开关只能感知通断，坐上去可能一直触发。把它放在桌上用手按松，校准后就能闯关。':'需另接能连续输出的压力垫。坐稳后测两次变化，再检查打字时会不会误触。轻松尝试即可，不要憋气或加力。';
    $('connect').hidden=active; $('live').hidden=!active;$('support').hidden=active||!unavailable;
    $('kind').textContent=(link?.kind==='ble'?'蓝牙':'USB')+'  /  BaiRui-Seat';
    $('usb').disabled=busy||!canUSB;
    $('ble').disabled=busy||!canBLE;
    $('begin').disabled=!connected;
    $('begin').textContent=current?'取消校准':ready?'重新校准':'开始校准';
    $('back').className=ready?'go':''; $('begin').className=ready?'':'go';
    $('back').textContent=ready?'返回闯关':'返回';
    $('status').textContent=ready?'校准通过':current?'校准中':connected?'已连接':active?'等待读数':busy?'连接中':'未连接';
    $('status').classList.toggle('valid',connected);
    $('guide').textContent=ready?'信号已就绪':current?'请按提示操作':connected?'准备好后，开始 11 秒校准':!canUSB&&!canBLE?'跟练不需要任何设备':'选择已装好程序的 ESP32-S3';
    $('fill').style.width=ready?'100%':'0%';
    render();
  }
  function render(){
    if(!panel.open)return;
    $('val').textContent=raw===null?'—':String(raw);
    $('desc').textContent=raw===null?'实时读数':mode==='D'?(raw?'按下':'松开'):'原始读数 / 4095';
    ctx.clearRect(0,0,740,135);
    ctx.lineWidth=1;ctx.strokeStyle='#29435e';ctx.beginPath();
    for(let x=0;x<=740;x+=74){ctx.moveTo(x,0);ctx.lineTo(x,135)}
    for(let y=7;y<135;y+=30){ctx.moveTo(0,y);ctx.lineTo(740,y)}
    ctx.stroke();
    ctx.beginPath();ctx.lineWidth=4;ctx.strokeStyle='#73fce4';ctx.lineJoin='round';
    for(let i=0;i<history.length;i++)ctx.lineTo(739-(history.length-1-i)*3.7,127-history[i]*119);
    ctx.stroke();
  }
  function status(label){fire('seat-status',{ready:!!cal,label,connected:!!link&&raw!==null,mode})}
  function send(down){if(pressed===down)return;pressed=down;fire('seat-input',{down})}
  function neutral(){send(false);armed=false;held=streak=trip=0}
  function reset(label,msg){
    current=cal=null;status(label);neutral();
    fire('seat-level',{level:0,raw:raw??0,mode,calibrated:false});
    tip(msg);update();
  }
  function choose(m){
    if(m===mode)return;
    mode=m;history=[];raw=null;
    reset(link?'待校准':'未连接',link?'已切换，请重新校准。':'用 USB 数据线，或通过蓝牙选择 BaiRui-Seat。');
  }
  const ends=[2,4,7,9,11];
  function calibrate(){
    if(!link||raw===null)return;
    if(current)return reset('待校准','校准已取消。');
    reset('校准中',mode==='D'?'手指按住再松开，跟随上方提示。':'坐稳，轻轻提起、完全放松。不适请停止。');
    current={start:now(),sets:ends.map(()=>[])};
    update();progress(now());
  }
  function progress(t){
    const c=current, elapsed=(t-c.start)/1000, index=ends.findIndex(l=>l>elapsed);
    if(index<0)return check(c.sets);
    const cue=mode==='D'?['手离开垫子','用手轻按住','松手，试着打字','再用手轻按住','松手']:['自然放松','轻轻提起','放松，试着打字','再轻轻提起','完全放松'];
    $('guide').textContent=(index+1)+'/5　'+cue[index]+'　'+Math.ceil(ends[index]-elapsed)+' 秒';
    $('fill').style.width=String(elapsed/11*100)+'%';
    if(raw!==null && elapsed>=(index===0?0:ends[index-1])+(index===2 ? 0.8 : 1.05)) c.sets[index].push(raw);
  }
  function check(sets) {
    const fail=why=>reset('待校准',why+' 暂不计分。可重新校准或跟练。');
    if(sets.some(v=>v.length<25))return fail('读数间断，请检查连接。');
    let base=0, delta=1;
    if(mode==='D'){
      if(sets.some((v,i)=>v.some(x=>x!==(i%2)))) return fail('开关未按提示切换。请将垫子放在桌上，手按后彻底松开。');
    }else{
      const rest=[...sets[0],...sets[2],...sets[4]];
      const median=v=>[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)];
      if(sets.flat().some(x=>x<20||x>4075)) return fail('读数接近上下限，请检查压力垫、接线或量程。');
      base=median(rest);
      const d1=median(sets[1])-base,d2=median(sets[3])-base;
      delta=(d1+d2)/2;
      if(Math.abs(delta)<36 || Math.abs(d1-d2)>.60*Math.abs(delta))return fail('两次变化太小或不一致，请调整垫子位置，不必加力。');
      if(rest.some(v=>Math.abs((v-base)/delta)>.27))return fail('放松或打字也会触发，暂时无法区分。');
      if([...sets[1],...sets[3]].some(v=>(v-base)/delta<.60||(v-base)/delta>1.55))return fail('读数波动较大，请检查坐姿或接触位置。');
    }
    current=null;cal={base,delta};neutral();history=history.map(v=>Math.max(0,Math.min(1,(v*(mode==='A'?4095:1)-base)/delta)));
    status(mode==='D'?'手按开关':'座压试验');
    tip(mode==='D'?'用手试按，曲线应随按松变化。返回后即可闯关。':'曲线显示相对变化。变换坐姿后请重新校准。',true);
    update();
  }
  function sample(x){
    const first=raw===null,t=now();raw=x;
    if(first){tip('已收到数据。校准通过后才能用垫子闯关。');status('待校准');update()}
    if(current)progress(t);
    const ratio=cal?(x-cal.base)/cal.delta:(mode==='D'?x:x/4095);
    const level=Math.max(0,Math.min(1,ratio));
    history.push(level);if(history.length>200)history.shift();
    if(t>drawAt){drawAt=t+35;render()}
    if(cal&&mode==='A'){
      const invalid=x<20||x>4075||ratio<-.65||ratio>2.35;
      trip=invalid?trip+1:0;
      if(trip>=3)return reset('需重校','坐姿变化过大或读数越界，已暂停输入，请重新校准。');
      if(invalid){streak=0;return}
    }
    fire('seat-level',{level,raw:x,mode,calibrated:!!cal});
    if(!cal||panel.open||document.hidden)return;
    if(!armed){streak=level<.33?streak+1:0;if(streak>=8){armed=true;streak=0}return}
    if(pressed&&t-held>6500)return reset('需重校','信号持续按住，已暂停输入。请松开并重新校准。');
    streak=(pressed?level<.33:level>.57)?streak+1:0;
    if(streak>=3){streak=0;held=t;send(!pressed)}
  }
  function feed(l,str){
    if(!l||link!==l||typeof str!=='string')return;
    const lines=(l.buf+str).split('\n');l.buf=lines.pop();
    if(l.buf.length>100)l.buf='';
    for(const line of lines){
      if(l!==link)return;
      const match=/^BR1,(\d{1,5}),([01]),(\d{1,4})\r?$/.exec(line);
      if(!match || +match[1]>65535 || +match[3]>4095)continue;
      const id=+match[1],gap=l.prev===null?1:(id-l.prev+65536)%65536;
      if(!gap)continue;
      const t=now();
      if(l.prev!==null&&(t-l.last>450||gap>12)&&(cal||current))reset('需重校','数据中断，已停用外设，请重新校准。');
      if(gap>1)streak=0;
      l.prev=id;l.last=t;
      sample(+match[mode==='D'?2:3]);
    }
  }
  async function stop(msg='已断开连接。'){
    const l=link;if(!l)return;
    link=null;busy=true;raw=null;history=[];
    clearInterval(l.timer);reset('未连接',msg);
    try{
      if(l.reader){try{await l.reader.cancel()}catch{}}
      if(l.port){try{await l.port.close()}catch{}}
      if(l.device?.gatt.connected)l.device.gatt.disconnect();
    }catch{}finally{busy=false;update()}
  }
  async function stream(l){
    const reader=l.reader,decoder=new TextDecoder();
    try{
      while(l===link){const {value,done}=await reader.read();if(done)break;feed(l,decoder.decode(value,{stream:true}))}
    }catch{}finally{
      try{reader.releaseLock()}catch{}
      if(l===link)stop('USB 已断开，请重新连接。');
    }
  }
  async function start(kind){
    if(busy||link)return;
    busy=true;
    tip(kind==='usb'?'请选择坐垫对应的 USB 设备。':'正在寻找 BaiRui-Seat，请确认已通电并开启蓝牙。');
    update();
    let l=null;
    try{
      l=link={kind,buf:'',prev:null,last:0};
      if(kind==='usb'){
        if(!navigator.serial)throw Error('请使用桌面版 Chrome、Edge 或配套电脑程序。');
        l.port=await navigator.serial.requestPort();
        if(l!==link)return;
        await l.port.open({baudRate:115200});
        if(l!==link){await l.port.close();return}
        l.reader=l.port.readable.getReader();stream(l);
      }else{
        if(!navigator.bluetooth)throw Error('此浏览器不支持蓝牙，请用桌面版 Chrome、Edge 或配套电脑程序。');
        const dev=l.device=await navigator.bluetooth.requestDevice({filters:[{name:'BaiRui-Seat'}],optionalServices:[service]});
        if(l!==link)return;
        dev.addEventListener('gattserverdisconnected',()=>{if(l===link)stop('蓝牙已断开，请重新连接。')},{once:true});
        const server=await dev.gatt.connect();
        if(l!==link){dev.gatt.disconnect();return}
        const s=await server.getPrimaryService(service),c=await s.getCharacteristic(tx),decoder=new TextDecoder();
        c.addEventListener('characteristicvaluechanged',e=>feed(l,decoder.decode(e.target.value,{stream:true})));
        await c.startNotifications();
      }
      if(l!==link)return;
      busy=false;
      const t0=now();
      if(!l.last)tip('正在核对坐垫信号，请稍候…');
      update();
      l.timer=setInterval(()=>{
        if(link!==l)return;
        if(!l.last&&now()-t0>5500)stop('没有收到坐垫读数。请检查程序、端口，再重新连接。');
        else if(l.last&&now()-l.last>700)stop('信号中断，外设已停用。请重新连接。');
      },120);
    }catch(e){
      const msg=e?.name==='NotFoundError'?(l?.device?'找不到配套的蓝牙服务，请检查坐垫固件。':'未选择设备，可以重新连接。'):
        e?.name==='SecurityError'||e?.name==='NotAllowedError'?'浏览器没有授权连接，请检查网站权限后重试。':
        /[\u4e00-\u9fa5]/.test(e?.message)?e.message:'连接失败。请检查设备、权限或关闭占用它的其他程序。';
      if(l){if(link===l)await stop(msg)}
      else{busy=false;tip(msg);update()}
    }
  }
  window.addEventListener('pagehide',()=>stop());
  function open(){
    if(!host.isConnected)document.body.appendChild(host);
    if(panel.open)return;
    neutral();panel.showModal();update();
  }
  function close(){
    if(current)reset('待校准','已取消校准。');
    if(busy&&link)stop('连接已取消。');
    neutral();panel.close();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){neutral();if(current)reset('待校准','切换窗口已中止校准。')}});
  panel.addEventListener('cancel',e=>{e.preventDefault();close()});
  for(const type of ['keydown','keyup','pointerdown','pointerup','click'])panel.addEventListener(type,e=>e.stopPropagation());
  $('x').onclick=$('back').onclick=close;
  $('usb').onclick=()=>start('usb');$('ble').onclick=()=>start('ble');
  $('off').onclick=()=>stop();
  $('D').onclick=()=>choose('D');$('A').onclick=()=>choose('A');$('begin').onclick=calibrate;
  tip(canUSB&&canBLE?'用 USB 数据线，或通过蓝牙选择 BaiRui-Seat。':canUSB?'用 USB 数据线接好坐垫，点上方按钮选择串口。':canBLE?'点蓝牙连接，选择 BaiRui-Seat。':'点返回，选择「跟着练」即可开始。');
  window.SeatPad=Object.freeze({open,close,disconnect:stop,get isOpen(){return panel.open},get ready(){return !!cal},get mode(){return mode},get connected(){return !!link&&raw!==null}});
})();
