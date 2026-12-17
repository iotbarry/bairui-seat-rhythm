/**
 * 浏览器回归测试专用。在页面脚本启动前替换硬件入口。
 * 测试从浏览器数据流进入网页，不直接触发游戏的计分事件。
 */
(() => {
  'use strict';
  const service = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const notify = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  const encode = new TextEncoder();
  let seq = 65510, clock = 1000, send, lose, simulatedTime = null;
  const test = window.testSeat = {
    requests: [], errors: [], closed: 0, levels: 0, cancelNext: false,
  };

  // 每个压力读数相隔 20 ms。保留浏览器自己的渲染帧与音频解码。
  Object.defineProperty(performance, 'now', { value: () => clock });
  window.addEventListener('seat-level', () => test.levels++);
  function check(ok, why) {
    if (!ok) { test.errors.push(why); throw new Error(why); }
  }
  function request(kind) {
    test.requests.push(kind);
    if (test.cancelNext) {
      test.cancelNext = false;
      throw new DOMException('No device selected', 'NotFoundError');
    }
  }
  const serial = {
    async requestPort() {
      request('usb');
      let controller;
      const readable = new ReadableStream({start(c) { controller = c; }});
      return {
        readable,
        async open(options) {
          check(options.baudRate === 115200, 'USB 波特率错误');
          send = bytes => controller.enqueue(bytes);
          lose = () => controller.close();
        },
        async close() { test.closed++; },
      };
    },
  };
  const bluetooth = {
    async requestDevice(options) {
      request('ble');
      check(options.filters.some(f => f.name === 'BaiRui-Seat'), '蓝牙广播名不符');
      check(options.optionalServices.includes(service), '缺少蓝牙服务授权');
      const device = new EventTarget();
      const tx = new EventTarget();
      tx.startNotifications = async () => {
        send = bytes => {
          tx.value = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
          tx.dispatchEvent(new Event('characteristicvaluechanged'));
        };
        lose = () => {
          device.gatt.connected = false;
          device.dispatchEvent(new Event('gattserverdisconnected'));
        };
        return tx;
      };
      device.gatt = {
        connected: false,
        async connect() { this.connected = true; return this; },
        async getPrimaryService(uuid) {
          check(uuid === service, '蓝牙服务标识不符');
          return { async getCharacteristic(id) {
            check(id === notify, '蓝牙通知标识不符');
            return tx;
          }};
        },
        disconnect() { this.connected = false; test.closed++; },
      };
      return device;
    },
  };
  // 不把请求转发给宿主浏览器。缺少硬件能力时也应可跟练。
  const unsupported = location.search.includes('unsupported=1');
  Object.defineProperties(navigator, {
    serial: { value: unsupported ? undefined : serial },
    bluetooth: { value: unsupported ? undefined : bluetooth },
  });
  test.installed = unsupported
    ? !navigator.serial && !navigator.bluetooth
    : navigator.serial === serial && navigator.bluetooth === bluetooth;

  async function deliver(line, split = false) {
    const bytes = encode.encode(line);
    if (split) {
      send(bytes.slice(0, 5));
      await Promise.resolve();
      send(bytes.slice(5));
    } else {
      send(bytes);
    }
    await Promise.resolve();
  }
  async function sample(down, adc = down ? 2700 : 2000) {
    seq = (seq + 1) % 65536;
    clock += 20;
    await deliver('BR1,' + seq + ',' + Number(down) + ',' + adc + '\r\n', seq % 7 === 0);
  }
  test.rejected = async () => {
    const start = test.levels;
    await deliver('OTHER,3,1,1234\nBR1,1,2,9\nBR1,4,1,4096\nBR1,65536,0,0\n');
    await deliver('BR1,' + seq + ',1,2001\n'); // 重复的序号。
    check(start === test.levels, '错误或重复数据进入游戏');
  };
  test.frames = async (count, down, adc) => {
    for (let i = 0; i < count; i++) await sample(down, adc);
  };
  test.calibrate = async valid => {
    for (let i = 1; i <= 555; i++) {
      const t = i / 50;
      const down = valid && ((t >= 2 && t < 4) || (t >= 7 && t < 9));
      await sample(down);
    }
    return SeatPad.ready;
  };
  test.lose = () => lose();
  test.stall = () => { clock += 801; };

  // 只在挑战部分替换歌曲位置读数，按谱面每秒送入 50 个样本。
  // 跟练的音乐播放、暂停、继续仍由浏览器执行。
  test.round = async hitCount => {
    if (simulatedTime === null) {
      Object.defineProperty(document.getElementById('song'), 'currentTime', {
        get: () => simulatedTime, set: v => { simulatedTime = v; },
      });
    }
    for (let i = 0; i <= 6000; i++) {
      simulatedTime = i / 50;
      const down = Rhythm.notes.some(([start, end], n) =>
        n < hitCount && simulatedTime >= start + .08 && simulatedTime < end + .08);
      await sample(down);
    }
  };

  // 取菊花区域的暖黄色像素数，验证花瓣真的开合，而非只切换文字。
  test.petals = () => {
    const canvas = document.getElementById('game');
    const image = canvas.getContext('2d').getImageData(160, 395, 580, 580).data;
    let gold = 0;
    for (let p = 0; p < image.length; p += 16) {
      if (image[p] > 220 && image[p+1] > 145 && image[p+1] > image[p+2] + 40) gold++;
    }
    return gold;
  };
})();

