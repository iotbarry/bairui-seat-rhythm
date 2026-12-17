import runpy, tempfile
from pathlib import Path
s=runpy.run_path('seat_setup.pyw')
class Board:
 CHIP_NAME='ESP32-S3'
 secure_download_mode=False
 def __init__(self,action):
  self.action=action; self.n=0; self.calls=[]
  if action=='wrong':self.CHIP_NAME='ESP32'
  if action=='locked':self.secure_download_mode=True
 def __enter__(self):return self
 def __exit__(self,*a):pass
 def read_mac(self):
  self.n+=1
  return [0,1,2,3,4,8 if self.n>1 and self.action=='switch' else 7]
 def get_security_info(self):return dict(chip_id=9,parsed_flags=dict(SECURE_BOOT_EN=self.action=='secure'), flash_crypt_cnt=int(self.action=='crypto'))
 def flash_type(self):return int(self.action=='octal')
 def change_baud(self,b):assert b==460800
 def connect_esp(self,**opts):assert opts['port']=='COM42';return self
 def attach_flash(self,d):pass
 def detect_flash_size(self,d):return '2MB' if self.action=='small' else '4MB'
 def run_stub(self,d):return self
 def read_flash(self,d,pos,block,no_progress):
  return bytes([pos//block])*(block-int(self.action=='short'))
 def reset_chip(self,*args):pass
 def write_flash(self,d,addrs,erase_all,force):
  assert not force and not erase_all
  assert addrs==[(0,s['image'](s['FIRMWARE']))]
  self.calls.append('write')
 def verify_flash(self,d,addrs):self.calls.append('verify')
 def approve(self,label,f):
  self.calls.append('asked')
  assert f.stat().st_size==4*1024*1024
  assert 'COM42' in label
  if self.action=='tamper':f.write_bytes(b'bad')
  return self.action!='cancel'
tmp=tempfile.TemporaryDirectory()
for case in ['ok','cancel','switch','small','wrong','short','tamper','octal','secure','locked','crypto','invalid_image','empty_port']:
 b=Board(case)
 try: result=s['install'](b,'COM42' if case!='empty_port' else '',s['FIRMWARE'] if case!='invalid_image' else Path('Launcher.cs'),Path(tmp.name), lambda text:None, b.approve)
 except ValueError: assert case not in ['ok','cancel']
 else: assert case in ['ok','cancel']
 assert b.calls==(['asked','write','verify'] if case=='ok' else ['asked'] if case in ['cancel','switch','tamper'] else [])
 print(case,'PASS')

tmp.cleanup()
