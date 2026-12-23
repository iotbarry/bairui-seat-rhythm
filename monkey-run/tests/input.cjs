// node tests/input.cjs   (Node 22+, offline, no device access)
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../public/input.js'),'utf8');
const tick = () => new Promise(done => setImmediate(done));

function rig(bridged=true) {
  let now=0, seq=65515, jumps=0;
  const timers = new Set(), calls=[];
  const win=new EventTarget(), doc=new EventTarget(), nav={};
  const host={
    async ports(){return [{id:'COM42',name:'COM42 · Espressif'}];},
    async scan(){return [{id:'TEST',name:'BaiRui-Seat'}];},
    async connect(kind,id){calls.push([kind,id]);return true;},
    async disconnect(){calls.push(['off']);return true;}
  };
  if(bridged)win.pywebview={api:host};
  win.addEventListener('pad-jump',e=>{assert.equal(e.detail.active,true);jumps++;});
  const ctx={window:win,document:doc,navigator:nav,performance:{now:()=>now},CustomEvent,TextDecoder,
    setInterval(fn){timers.add(fn);return fn;},clearInterval(fn){timers.delete(fn);}};
  vm.runInNewContext(source,ctx);
  const pad=win.MonkeyPad;
  const fire=(data,name='seat-data')=>win.dispatchEvent(new CustomEvent(name,{detail:data}));
  const wait=ms=>{now+=ms; for (const fn of timers) fn();};
  function frames(raw,digital=0,n=1) {
    for(let i=0;i<n;i++){wait(20);fire('BR1,'+(seq++%65536)+','+digital+','+raw+'\r\n');}
  }
  async function ready(raw=119,digital=0) {
    const p=pad.connect('usb','COM42');
    await tick();
    frames(raw,digital,55); await p;
    assert.equal(pad.status.state,'ready');
    assert.equal(pad.status.baseline,raw);
  }
  return {win,doc,nav,pad,host,fire,frames,wait,ready,calls,jumps:()=>jumps};
}

test('Only valid BR1 data connects, including split lines, CRLF and rollover',async()=>{
  const {pad,fire,calls}=rig();
  assert.equal(Object.isFrozen(pad.status),true);
  assert.equal(pad.status.threshold,220);
  assert.equal((await pad.list('ble'))[0].name,'BaiRui-Seat');
  let resolved=false;
  const p=pad.connect('usb').then(()=>resolved=true);
  await tick();
  fire('BR1,0,2,50\nBR1,-1,0,50\nBR1,65536,0,44\nBR1,100,1,4096\n');
  fire('x'.repeat(50));fire('BR1,55,0,90\n');
  fire('BR1,65535,0,1');
  await tick();
  assert.equal(resolved,false);assert.equal(pad.status.state,'connecting');
  fire('18\r\nBR1,0,1,119\nBR1,0,0,3333\n');
  await p;
  assert.equal(pad.status.state,'calibrating');
  assert.equal(pad.status.raw,119);assert.equal(pad.status.digital,1);
  await pad.disconnect();
  assert.deepEqual(calls,[['usb','COM42'],['off']]);
});

test('Jitter, isolated spike, slow drift, hold, hysteresis, release and second press',async()=>{
  const {ready,frames,jumps,pad}=rig(); await ready();
  for(let i=0;i<200;i++)frames(119+Math.round(i/2));
  frames(3000);frames(220,0,5);
  assert.equal(jumps(),0);assert.ok(pad.status.baseline>150);
  frames(4095,1,250);assert.equal(jumps(),1);assert.ok(pad.status.active);
  frames(330,1,10);frames(4095,1,5);assert.equal(jumps(),1);
  frames(118,0,5);assert.equal(pad.status.active,false);
  frames(500,1,2);assert.equal(jumps(),2);
  await pad.disconnect();
});
test('Auto reverses at high rest, tolerates stuck DO, recalibration and forced directions',async()=>{
  const {ready,frames,jumps,pad}=rig(); await ready(4095,1);
  frames(4095,1,50); assert.equal(jumps(),0);
  frames(2999,1,10);frames(4095,1,5); assert.equal(jumps(),1);
  assert.ok(pad.calibrate());frames(1200,0,56);
  assert.equal(pad.status.baseline,1200);
  pad.configure({mode:'fall',threshold:160});
  frames(1200,0,6);frames(1800,0,6);frames(1050,0,3);assert.equal(jumps(),1);
  frames(950,0,3);assert.equal(jumps(),2);
  pad.configure({mode:'rise'});frames(1800,0,5);assert.equal(jumps(),2);
  frames(1200,0,6);frames(1400,0,3);assert.equal(jumps(),3);
  assert.throws(()=>pad.configure({mode:'x'}));
  assert.throws(()=>pad.configure({threshold:0}));
  await pad.disconnect();
});
test('Digital mode requires a stable release, suppresses bouncing and holds',async()=>{
  const {ready,frames,jumps,pad}=rig();await ready();
  pad.configure({mode:'digital'});
  frames(4000,1,30);assert.equal(jumps(),0);
  frames(4000,0,5);frames(4000,1);frames(4000,0,2);assert.equal(jumps(),0);
  frames(100,1,100);assert.equal(jumps(),1);
  frames(100,0,2);frames(100,1,8);assert.equal(jumps(),1);
  frames(500,0,5);frames(500,1,2);assert.equal(jumps(),2);
  await pad.disconnect();
});
test('Interruption, hidden tab, stale data, explicit disconnect and lost event never jump',async()=>{
  const {ready,wait,fire,frames,doc,jumps,pad}=rig();await ready();
  frames(1400);wait(350);frames(1400,0,9);assert.equal(jumps(),0);
  frames(120,0,5);doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
  frames(2200,1,9);doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
  frames(2200,1,9);assert.equal(jumps(),0);
  frames(120,0,6);frames(1900,1);wait(1200);frames(2000,1,3);
  assert.equal(pad.status.state,'error');assert.equal(jumps(),0);
  await pad.disconnect();assert.equal(pad.status.state,'off');assert.equal(pad.status.raw,null);
  await ready();fire('座垫断开','seat-lost');frames(4000,1,5);
  assert.equal(pad.status.state,'error');assert.equal(jumps(),0);
});
test('No data, cancelled connection and bridge failure',async()=>{
  const {wait,pad,host}=rig();
  const p=pad.connect('usb','COM42');await tick();wait(5200);
  await assert.rejects(p,/未收到/);
  const q=pad.connect('ble','TEST');await tick();await pad.disconnect();
  await assert.rejects(q,/已取消/);
  host.connect=async()=>{throw Error('端口已占用');};
  await assert.rejects(pad.connect('usb','COM42'),/端口已占用/);
  assert.equal(pad.status.state,'error');
});
test('Web Serial reads bytes and closes on disconnect',async()=>{
  const {pad,nav}=rig(false);let source,closed=false;
  assert.equal((await pad.list('usb')).length,0);
  nav.serial={requestPort:async()=>({
    open:async opts=>assert.equal(opts.baudRate,115200),
    readable:new ReadableStream({start(c){source=c;}}),close:async()=>closed=true
  })};
  const p=pad.connect('usb');await tick();
  source.enqueue(Buffer.from('BR1,23,0,12'));source.enqueue(Buffer.from('2\n'));
  await p;assert.equal(pad.status.raw,122);
  await pad.disconnect();assert.ok(closed);
});
test('Web Bluetooth receives notifications and handles link loss',async()=>{
  const {pad,nav}=rig(false);
  const dev=new EventTarget(), tx=new EventTarget();
  tx.startNotifications=async()=>{};
  dev.gatt={connected:true,disconnect(){this.connected=false;},
    connect:async()=>({getPrimaryService:async()=>({getCharacteristic:async()=>tx})})};
  nav.bluetooth={requestDevice:async opts=>{assert.equal(opts.filters[0].name,'BaiRui-Seat');return dev;}};
  const p=pad.connect('ble');await tick();
  tx.value=Buffer.from('BR1,12,0,3788\n');
  tx.dispatchEvent(new Event('characteristicvaluechanged'));await p;
  assert.equal(pad.status.raw,3788);
  dev.dispatchEvent(new Event('gattserverdisconnected'));await tick();
  assert.equal(pad.status.state,'error');assert.equal(dev.gatt.connected,false);
});

