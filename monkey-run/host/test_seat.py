"""Launch without any physical device discovery or real port access."""
from types import SimpleNamespace as Obj
from unittest.mock import patch
import unittest,time
import seat
def until(cond):
    for i in range(150):
        if cond():return
        time.sleep(.01)
    raise AssertionError('timeout')
class Port:
    def __init__(self,*a,**kw):
        self.data=b'BR1,65535,1,4095\r\nBR1,0,0,0\nBR1,1,1,685\n'
        self.fail=False;self.closed=False
    @property
    def in_waiting(self):
        if self.fail:raise OSError('gone')
        return len(self.data)
    def open(self):pass
    def read(self,count):
        buf=self.data[:count]
        self.data=self.data[count:]
        return buf
    def close(self):self.closed=True
class Client:
    def __init__(self,dev,disconnected_callback,**kw):
        self.dev=dev;self.drop=disconnected_callback;self.services=self
    async def connect(self):self.is_connected=True
    async def disconnect(self):self.is_connected=False;self.drop(self)
    def get_service(self,x):
        assert x==seat.SERVICE
        return self
    def get_characteristic(self,x):
        assert x==seat.TX
        return Obj(properties=['notify'])
    async def start_notify(self,characteristic,fn):self.on_data=fn
addr='A0:10:20:33:44:55'
async def fake(**kw):
    assert kw['scanning_mode']=='active'
    dev=Obj(name=None,address=addr)
    return {0:(dev,Obj(local_name='BaiRui-Seat')),1:(Obj(address='11:22:33:44:55:66'),Obj(local_name='NotSeat'))}
class Cases(unittest.TestCase):
    def setUp(self):
        self.events=[]
        self.api=seat.Seat(lambda e,d:self.events.append((e,d)))
    def tearDown(self):self.api._close()
    def test_parser(self):
        f=seat.Framer()
        for x in [b'BR1,9,0,4096\n',b'BR1,65536,1,1\n',b'BR1,13,2,2\n', b'BR1,0,0,1);alert(1)\n',b'\xff\x00\n',b'!'*2000+b'BR1,1,1,1\n',b'BR1,0,0']:self.assertEqual(f.add(x),[])
        self.assertEqual(f.add(b',1234\r\n'),['BR1,0,0,1234\n'])
    @patch('seat.serial.Serial',new=Port)
    @patch('seat.list_ports.comports',return_value=[Obj(vid=0x303a,device='COM8'),Obj(vid=0x303a,device='bad'),Obj(vid=0x1234,device='COM5')])
    def test_usb(self,_):
        self.assertEqual([x['id'] for x in self.api.ports()],['COM8'])
        with self.assertRaises(RuntimeError):self.api.connect('usb','COM5')
        self.assertTrue(self.api.connect('usb','COM8'))
        until(lambda:self.events)
        self.assertEqual(self.events[0],('seat-data','BR1,65535,1,4095\nBR1,0,0,0\nBR1,1,1,685\n'))
        mock=self.api._usb;mock.fail=True
        until(lambda:len(self.events)>1)
        self.assertTrue(mock.closed)
        self.assertEqual(self.events[-1][0],'seat-lost')
    @patch('seat.BleakScanner.discover',new=fake)
    @patch('seat.BleakClient',new=Client)
    def test_ble(self):
        with self.assertRaises(RuntimeError):self.api.connect('ble',addr)
        self.assertEqual([x['id'] for x in self.api.scan()],[addr])
        self.assertTrue(self.api.connect('ble',addr))
        c=self.api._client
        for data in [b'BR1,0,1,',b'11\nBR1,1,0,11\n',b'BR1,2,1,120\n']:
            c.on_data(None,data)
        until(lambda:len(''.join(x[1] for x in self.events).splitlines())>=3)
        self.assertEqual(''.join(x[1] for x in self.events),'BR1,0,1,11\nBR1,1,0,11\nBR1,2,1,120\n')
        self.assertTrue(self.api.disconnect())
        old=self.events[:]
        c.drop(c);c.on_data(None,b'BR1,9,1,333\n')
        time.sleep(.06)
        self.assertEqual(self.events,old)
        self.api.connect('ble',addr)
        self.api._client.drop(None)
        until(lambda:self.events[-1][0]=='seat-lost')
    @patch('seat.BleakScanner.discover',new=fake)
    @patch('seat.BleakClient',new=Client)
    def test_50fps(self):
        self.api.scan();self.api.connect('ble',addr)
        c=self.api._client
        for i in range(50):
            c.on_data(None,f'BR1,{i},1,2345\n'.encode())
            time.sleep(.02)
        until(lambda:len(''.join(x[1] for x in self.events).splitlines())==50)
        self.assertTrue(self.api.disconnect())
if __name__=='__main__':unittest.main(verbosity=2)
