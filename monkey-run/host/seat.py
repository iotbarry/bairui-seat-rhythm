"""Local, read-only seat transport. No signal storage or automatic pairing."""
import asyncio,contextlib,re,threading,time,queue,json,concurrent.futures
import serial
from serial.tools import list_ports
from bleak import BleakClient,BleakScanner
SERVICE='6e400001-b5a3-f393-e0a9-e50e24dcca9e'
TX='6e400003-b5a3-f393-e0a9-e50e24dcca9e'
NAME='BaiRui-Seat'
CHIPS={0x303a:'Espressif',0x10c4:'CP210x',0x1a86:'CH34x / CH91xx',0x0403:'FTDI',0x067b:'PL2303'}
LINE=re.compile(rb'BR1,([0-9]{1,5}),([01]),([0-9]{1,4})\r?')
class Framer:
    def __init__(self):
        self.buf=b''
        self.dropping=False
    def add(self,chunk):
        if len(chunk)>4096:
            self.buf=b'';self.dropping=not chunk.endswith(b'\n')
            return []
        parts=(self.buf+bytes(chunk)).split(b'\n')
        self.buf=parts.pop()
        out=[]
        for raw in parts:
            if self.dropping:
                self.dropping=False
                continue
            mt=LINE.fullmatch(raw)
            if not mt:continue
            seq,switch,adc=map(int,mt.groups())
            if seq<=65535 and adc<=4095:
                out.append(f'BR1,{seq},{switch},{adc}\n')
        if len(self.buf)>32:
            self.buf=b''
            self.dropping=True
        return out[-12:]

class Seat:
    def __init__(self,sink):
        self._sink=sink
        self._loop=asyncio.new_event_loop()
        self._worker=threading.Thread(target=self._loop.run_forever,daemon=True)
        self._worker.start()
        self._q=queue.Queue(maxsize=16)
        self._guard=threading.Lock()
        self._online=False
        self._token=0
        self._known={}
        self._client=None
        self._usb=None
        self._reader=None
        self._watcher=None
        self._closed=False
        self._pump=threading.Thread(target=self._deliver,daemon=True)
        self._pump.start()

    def _sync(self,coro,timeout,message):
        future=asyncio.run_coroutine_threadsafe(coro,self._loop)
        try:return future.result(timeout=timeout)
        except concurrent.futures.TimeoutError:
            future.cancel()
            raise RuntimeError('连接超时，请检查设备状态并重试。') from None
        except Exception:raise RuntimeError(message) from None

    def ports(self):
        try:
            return [{'id':x.device,'name':f'{x.device} · {CHIPS[x.vid]}'}
                for x in list_ports.comports()
                if x.vid in CHIPS and re.fullmatch('COM[1-9][0-9]{0,3}',x.device)]
        except Exception:raise RuntimeError('读取串口失败，请检查驱动。') from None

    async def _scan(self):
        devices=await BleakScanner.discover(timeout=4.5,return_adv=True,scanning_mode='active')
        known={}
        for dev,adv in devices.values():
            if (adv.local_name or dev.name)!=NAME:continue
            addr=str(dev.address).upper()
            if re.fullmatch(r'(?:[0-9A-F]{2}:){5}[0-9A-F]{2}',addr):
                known[addr]=dev
        self._known=known
        return [{'id':addr,'name':NAME+' · '+addr[-5:]} for addr in sorted(known)]
    def scan(self):
        with self._guard:
            return self._sync(self._scan(),10,'无法搜索座垫，请先打开电脑蓝牙。')

    def connect(self,kind,id):
        with self._guard:
            if not (isinstance(id,str) and isinstance(kind,str) and kind in ('usb','ble')):
                raise RuntimeError('请选择 USB 或蓝牙座垫。')
            if kind=='usb' and id not in {x['id'] for x in self.ports()}:
                raise RuntimeError('请选择列表内的 USB 串口。')
            if kind=='ble' and id not in self._known:
                raise RuntimeError('请先搜索并选择蓝牙座垫。')
            msg=('串口打开失败，请检查连接线并关闭占用串口的程序。' if kind=='usb'
                 else '蓝牙连接失败，请确认座垫已开机、支持数据通知，且未连接其他设备。')
            return self._sync(self._open(kind,id),22,msg)

    def disconnect(self):
        with self._guard:return self._sync(self._stop(),6,'断开连接时发生错误，请重新打开游戏。')

    async def _open(self,kind,ident):
        await self._stop()
        token=self._token
        self._framer=Framer()
        self._recent=time.monotonic()+3
        self._pending=[]
        self._flushing=False
        try:
            if kind=='usb':
                port=serial.Serial(port=None,baudrate=115200,timeout=0)
                self._usb=port
                port.dtr=False
                port.rts=False
                port.port=ident
                port.open()
                self._reader=asyncio.create_task(self._read(token,port))
            else:
                def disconnected(client):
                    if not self._closed:
                        self._loop.call_soon_threadsafe(self._lost,token,'蓝牙座垫已断开。')
                client=BleakClient(self._known[ident],disconnected_callback=disconnected,timeout=10)
                self._client=client
                await client.connect()
                service=client.services.get_service(SERVICE)
                char=service.get_characteristic(TX) if service else None
                if not char or 'notify' not in char.properties:raise ValueError
                def recv(_,data):
                    if not self._closed and len(data)<=512:
                        self._loop.call_soon_threadsafe(self._feed,token,bytes(data))
                await client.start_notify(char,recv)
                if not client.is_connected or token!=self._token:raise RuntimeError
            self._online=True
            self._recent=time.monotonic()+3
            self._watcher=asyncio.create_task(self._watch(token))
            return True
        except BaseException:
            await self._stop()
            raise
    async def _read(self,token,port):
        try:
            while token==self._token:
                count=port.in_waiting
                if count:self._feed(token,port.read(min(count,1024)))
                await asyncio.sleep(.008)
        except Exception:self._lost(token,'USB 座垫已断开。')
    async def _watch(self,token):
        while token==self._token:
            await asyncio.sleep(.25)
            if time.monotonic()-self._recent>2.5:
                self._lost(token,'未收到有效座垫数据，请检查接线与程序后重连。')
                return

    def _feed(self,token,data):
        if token!=self._token or not self._online:return
        lines=self._framer.add(data)
        if not lines:return
        self._recent=time.monotonic()
        self._pending=(self._pending+lines)[-32:]
        if not self._flushing:
            self._flushing=True
            self._loop.call_later(.005,self._flush,token)
    def _flush(self,token):
        if token!=self._token or not self._online:return
        self._flushing=False
        lines,self._pending=self._pending,[]
        self._send(token,'seat-data',''.join(lines))

    def _send(self,token,event,data):
        if self._q.full():
            with contextlib.suppress(queue.Empty):self._q.get_nowait()
        with contextlib.suppress(queue.Full):self._q.put_nowait((token,event,data))
    def _deliver(self):
        while not self._closed:
            msg=self._q.get()
            if not msg:return
            token,event,data=msg
            if token!=self._token:continue
            with contextlib.suppress(Exception):self._sink(event,data)

    def _lost(self,token,message):
        if self._online and token==self._token:
            self._online=False
            asyncio.create_task(self._stop(message))
    async def _stop(self,lost=None):
        self._online=False
        self._token+=1
        client,self._client=self._client,None
        usb,self._usb=self._usb,None
        for t in (self._reader,self._watcher):
            if t:t.cancel()
        self._reader=self._watcher=None
        if usb is not None:
            with contextlib.suppress(Exception):usb.close()
        if lost:self._send(self._token,'seat-lost',lost)
        if client is not None:
            with contextlib.suppress(Exception):await asyncio.wait_for(client.disconnect(),3)
        return True

    def _close(self):
        self._closed=True
        with contextlib.suppress(Exception):self._sync(self._stop(),4,'关闭')
        with contextlib.suppress(queue.Full):self._q.put_nowait(None)
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._worker.join(timeout=2)
        if not self._worker.is_alive():self._loop.close()

def script(event,data):
    return 'window.dispatchEvent(new CustomEvent('+json.dumps(event)+',{detail:'+json.dumps(data)+'}));'



