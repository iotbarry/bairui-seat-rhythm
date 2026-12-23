/* BaiRui-Seat · BR1. One physical press per jump. No writes or persistent readings. */
(() => {
  'use strict';
  const SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const TX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  const FRAME = /^BR1,(\d{1,5}),([01]),(\d{1,4})\r?$/;
  const now = () => performance.now();
  const blank = {kind:null, raw:null, digital:null, baseline:null, active:false, direction:1};
  let current = null, closing = null;
  let status = Object.freeze({...blank, state:'off', message:'未连接', mode:'auto', threshold:220});

  function emit(name) { window.dispatchEvent(new CustomEvent(name, {detail:status})); }
  function update(fields) {
    status = Object.freeze({...status, ...fields});
    emit('pad-status');
  }
  function reset(s) {
    s.armed = false;
    s.rising = s.rest = 0;
  }
  function calibrate() {
    if (!current || status.raw === null) return false;
    reset(current);
    current.start = now();
    current.samples = [];
    update({state:'calibrating', baseline:null, active:false, message:'保持放松，约 1 秒'});
    return true;
  }
  function configure({mode=status.mode, threshold=status.threshold}={}) {
    if (!['auto','digital','rise','fall'].includes(mode)) throw Error('请选择触发方式。');
    threshold = Math.round(Number(threshold));
    if (!(threshold >= 1 && threshold <= 4095)) throw Error('触发差值应为 1 至 4095。');
    if (mode===status.mode && threshold===status.threshold) return;
    if (current) reset(current);
    update({mode,threshold,active:false});
  }
  function sample(s, seq, digital, raw) {
    const t = now(), gap = s.seq == null ? 1 : (seq - s.seq + 65536) % 65536;
    if (!gap) return; // Repeats are not a heartbeat.
    const stale = t - s.last > 260 || gap > 4;
    s.seq = seq;
    s.last = t;
    if (gap !== 1) s.rising = s.rest = 0;
    if (status.state === 'connecting') {
      s.start = t;
      s.samples = [];
      s.first(true);
      update({state:'calibrating', raw, digital, message:'保持放松，约 1 秒'});
    }
    if (s !== current) return;
    if (status.state === 'calibrating') {
      if (stale) { s.samples = []; s.start = t; }
      if (s.samples.length >= 64) s.samples.shift();
      s.samples.push(raw);
      if (s.samples.length < 24 || t - s.start < 960) {
        update({raw,digital});
        return;
      }
      const sorted = s.samples.slice().sort((a,b)=>a-b);
      s.base = sorted[Math.floor(sorted.length / 2)];
      s.direction = s.base >= 2048 ? -1 : 1;
      s.samples = [];
      reset(s);
      update({state:'ready', raw, digital, baseline:s.base, direction:s.direction, message:'已连接'});
      return;
    }
    if (stale || document.hidden) {
      reset(s);
      update({raw,digital,active:false});
      return;
    }
    const {mode,threshold} = status;
    const dir = mode === 'auto' ? s.direction : mode === 'fall' ? -1 : 1;
    const delta = (raw - s.base) * dir;
    // Auto uses only AO; the comparator can stay high for a seated player.
    const down = mode === 'digital' ? digital === 1 : delta >= threshold;
    const released = mode === 'digital' ? digital === 0 : delta < threshold * 0.42;
    let active = status.active, jump = false;
    if (released) {
      s.rising = 0;
      if (++s.rest >= 4) {
        active = false;
        s.armed = true;
        // Follow slow baseline drift only near rest. A long hold cannot retrigger.
        if (Math.abs(delta) < threshold * 0.32) s.base += (raw-s.base) * 0.012;
      }
    } else {
      s.rest = 0;
      if (!down || !s.armed) s.rising = 0;
      else if (++s.rising >= 2) {
        active = jump = true;
        reset(s);
      }
    }
    update({raw,digital,active,baseline:Math.round(s.base)});
    if (jump && s === current && status.active) emit('pad-jump');
  }
  function feed(s, chunk) {
    if (!s || s !== current || typeof chunk !== 'string') return;
    const lines = (s.buf + chunk).split('\n');
    s.buf = lines.pop();
    for (const line of lines) {
      if (s !== current) return;
      if (s.dropping) { s.dropping = false; continue; }
      const m = FRAME.exec(line);
      if (m && +m[1] <= 65535 && +m[3] <= 4095) sample(s,+m[1],+m[2],+m[3]);
    }
    if (s.buf.length > 32) { s.buf = ''; s.dropping = true; }
  }

  function message(error, fallback) {
    if (error?.name === 'NotFoundError') return '未选择设备。';
    return /[\u4e00-\u9fff]/.test(error?.message) ? error.message : fallback;
  }
  function validate(kind) {
    if (kind !== 'usb' && kind !== 'ble') throw Error('请选择 USB 或蓝牙。');
  }
  async function list(kind) {
    validate(kind);
    const api = window.pywebview?.api;
    if (!api) return [];
    return kind === 'usb' ? api.ports() : api.scan();
  }
  async function cleanup(s) {
    if (s.hostOpen) await s.api.disconnect();
    if (s.reader) {
      try { await s.reader.cancel(); } catch {}
      await s.reading;
    }
    if (s.portOpen) await s.port.close();
    s.tx?.removeEventListener('characteristicvaluechanged', s.receive);
    s.device?.removeEventListener('gattserverdisconnected',s.lost);
    if (s.device?.gatt.connected) s.device.gatt.disconnect();
  }
  async function close(s, error='') {
    if (!s || s !== current) return closing;
    current = null;
    clearInterval(s.timer);
    s.error = error || '已取消连接。';
    s.first(false);
    // Serialize closing/opening the same Windows port.
    const next = Promise.resolve().then(() => cleanup(s)).catch(() => {
      if (!current && !error) update({...blank,state:'error',message:'断开失败，请重新打开游戏。'});
    });
    closing = next;
    update({...blank,state:error?'error':'off',message:error || '未连接'});
    await next;
    if (closing === next) closing = null;
  }
  function disconnect() {
    if (!current && status.state === 'error') update({...blank,state:'off',message:'未连接'});
    return close(current);
  }
  async function pump(s) {
    const decoder = new TextDecoder();
    try {
      while (s === current) {
        const {done,value} = await s.reader.read();
        if (done) break;
        feed(s, decoder.decode(value,{stream:true}));
      }
    } catch {} finally {
      s.reader.releaseLock();
      if (s === current) void close(s,'USB 已断开，请重新连接。');
    }
  }
  async function open(s, kind, id) {
    if (s.api) {
      if (id == null) {
        const devices = await list(kind);
        if (devices.length !== 1) throw Error(devices.length ? '请选择要连接的设备。' : '未发现设备，请检查连接。');
        id = devices[0].id;
      }
      if (s !== current) return;
      s.hostOpen = true;
      if (await s.api.connect(kind,id) === false) throw Error('设备未连接。');
    } else if (kind === 'usb') {
      if (!navigator.serial) throw Error('请用电脑端 Chrome、Edge 或游戏电脑版连接 USB。');
      s.port = await navigator.serial.requestPort();
      if (s !== current) return;
      await s.port.open({baudRate:115200});
      if (s !== current) return s.port.close();
      s.portOpen = true;
      s.reader = s.port.readable.getReader();
      s.reading = pump(s);
    } else {
      if (!navigator.bluetooth) throw Error('请用支持蓝牙的 Chrome、Edge 或游戏电脑版。');
      s.device = await navigator.bluetooth.requestDevice({filters:[{name:'BaiRui-Seat'}],optionalServices:[SERVICE]});
      if (s !== current) return;
      s.lost = () => void close(s,'蓝牙已断开，请重新连接。');
      s.device.addEventListener('gattserverdisconnected',s.lost);
      const server = await s.device.gatt.connect();
      if (s !== current) return server.disconnect();
      const service = await server.getPrimaryService(SERVICE);
      s.tx = await service.getCharacteristic(TX);
      if (s !== current) return;
      const decoder = new TextDecoder();
      s.receive = event => feed(s, decoder.decode(event.target.value,{stream:true}));
      s.tx.addEventListener('characteristicvaluechanged',s.receive);
      await s.tx.startNotifications();
    }
  }
  async function connect(kind,id) {
    validate(kind);
    if (current) await disconnect();
    if (closing) await closing;
    if (current) throw Error('正在连接，请稍后再试。');
    const s = current = {api:window.pywebview?.api, buf:'', last:now()};
    const data = new Promise(resolve => { s.first = resolve; });
    update({...blank,state:'connecting',kind,message:'等待设备数据…'});
    try {
      if (s === current) await open(s,kind,id);
      if (s !== current) throw Error(s.error);
      const start = now();
      s.timer = setInterval(() => {
        if (s.seq == null && now() - start > 5000) void close(s,'未收到坐垫数据，请检查端口和板上程序。');
        else if (s.seq != null && now() - s.last > 1100) void close(s,'信号中断，请重新连接。');
      },120);
      if (!(await data) || s !== current) throw Error(s.error);
      return true;
    } catch (err) {
      const msg = s.error || message(err,kind === 'usb' ? '无法连接，请关闭占用 USB 的程序。' : '无法连接，请检查蓝牙和设备电源。');
      await close(s,msg);
      throw Error(msg);
    }
  }
  window.addEventListener('seat-data', e => { if (current?.api) feed(current,e.detail); });
  window.addEventListener('seat-lost', e => { if (current?.api) void close(current,String(e.detail || '设备已断开。')); });
  document.addEventListener('visibilitychange', () => {
    if (current && status.state === 'ready') { reset(current); update({active:false}); }
  });
  window.MonkeyPad = Object.freeze({list,connect,disconnect,calibrate,configure,get status(){return status;}});
})();

