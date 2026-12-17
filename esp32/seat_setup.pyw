"""BaiRui-Seat | First installation. Nothing connects on startup."""
from pathlib import Path
from datetime import datetime
import hashlib, os, sys, re, threading, tkinter as tk
from tkinter import ttk, messagebox
if sys.stdout is None:
    sys.stdout = open(os.devnull, 'w')
if sys.stderr is None:
    sys.stderr = open(os.devnull, 'w')
import ctypes

FIRMWARE = Path(__file__).resolve().with_name('BaiRui-Seat-S3.bin')
EXPECTED = 'bb7622b3731792e8599f6c97e3866889dfa33c3d79e04b79db1a06993e628633'
BACKUPS = Path(os.environ['LOCALAPPDATA']) / 'BaiRui-Seat' / 'Backups'

def ensure(ok,msg):
    if not ok:
        raise ValueError(msg)

def image(path):
    ensure(path.is_file(), '请把写入助手和配套的 BaiRui-Seat-S3.bin 放在同一文件夹。')
    ensure(path.stat().st_size==670304,'程序文件大小有误。请重新解压原包。')
    data=path.read_bytes()
    ensure(hashlib.sha256(data).hexdigest()==EXPECTED,'程序文件校验未通过，请重新解压原包。')
    return data

def identity(dev):
    ensure(dev.CHIP_NAME=='ESP32-S3' and not dev.secure_download_mode,'只支持未锁定的 ESP32-S3。')
    sec=dev.get_security_info()
    ensure(sec['chip_id']==9 and not sec['parsed_flags']['SECURE_BOOT_EN']
           and sec['flash_crypt_cnt']==0,'板子带有安全保护、加密记录或型号不符，已停止。')
    ensure(dev.flash_type()==0,'检测到八线闪存或无法确认四线模式，已停止。')
    mac=bytes(dev.read_mac())
    ensure(len(mac)==6 and mac!=bytes(6) and mac!=b'\xff'*6,'无法核实开发板身份。')
    return mac.hex(':').upper()

def install(api,port,path,directory,note,confirm):
    ensure(re.fullmatch(r'COM[1-9][0-9]{0,3}',port),'请明确选择 USB 端口。')
    data=image(path)
    note('检查 '+port+' 的型号、保护状态和闪存规格…')
    with api.connect_esp(port=port,chip='auto',connect_attempts=3) as rom:
        mac=identity(rom)
        dev=api.run_stub(rom)
        try:
            dev.change_baud(460800)
            api.attach_flash(dev)
            size=api.detect_flash_size(dev)
            ensure(size in ['4MB','8MB','16MB','32MB'],'仅支持容量明确的 4、8、16 或 32 MB 四线闪存。')
            total=int(size[:-2])*1024*1024
            directory.mkdir(exist_ok=True,parents=True)
            label='ESP32-S3　'+port+'　'+size+'　四线\n设备 '+mac
            name=datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'-'+mac.replace(':','')
            temp=directory/(name+'.part')
            final=directory/(name+'.bin')
            block=512*1024
            h=hashlib.sha256()
            with temp.open('xb') as f:
                for pos in range(0,total,block):
                    note('正在完整备份 '+size+'　'+str(pos*100//total)+'%　请勿拔线')
                    b=api.read_flash(dev,pos,block,no_progress=True)
                    ensure(b and len(b)==block,'备份不完整，已停止。')
                    f.write(b)
                    h.update(b)
                f.flush()
                os.fsync(f.fileno())
            ensure(temp.stat().st_size==total and hashlib.sha256(temp.read_bytes()).digest()==h.digest(),'本地备份校验失败，已停止。')
            temp.rename(final)
            note('完整备份校验通过，等待你确认。')
            if confirm(label,final) is not True:
                return '已取消，原程序未覆盖。备份已保留。'
            ensure(bytes(dev.read_mac()).hex(':').upper()==mac and dev.flash_type()==0 and
                   api.detect_flash_size(dev)==size,'设备已变化，未写入。')
            ensure(final.stat().st_size==total and hashlib.sha256(final.read_bytes()).digest()==h.digest(),'备份已变化，未写入。')
            ensure(image(path)==data,'文件已变化，未写入。')
            note('正在写入游戏控制器程序，请勿断电…')
            api.write_flash(dev,[(0,data)],erase_all=False,force=False)
            note('正在回读并核对写入内容…')
            api.verify_flash(dev,[(0,data)])
            return '写入并核对成功。按一下 RESET，再打开游戏连接坐垫。'
        finally:
            try: api.reset_chip(dev,'hard-reset')
            except Exception: pass

def main():
    ctypes.windll.user32.SetProcessDPIAware()
    root=tk.Tk()
    root.title('程序猿白瑞  ·  坐垫首次写入')
    root.resizable(False,False)
    root.configure(bg='#f2f6f9')
    root.option_add('*Font', '{Microsoft YaHei UI} 10')
    try:
        import esptool
        from serial.tools import list_ports
        ensure(esptool.__version__.startswith('5.6.'),'需要本机 esptool 5.6。')
        image(FIRMWARE)
    except Exception as exc:
        root.withdraw()
        messagebox.showerror('暂时无法启动',str(exc)+'\n也可按同目录说明使用 Arduino IDE。',parent=root)
        root.destroy()
        return
    busy=False
    ports=[]
    panel=tk.Frame(root,bg='#112745',padx=28,pady=20)
    panel.pack(fill='x')
    tk.Label(panel,text='坐垫控制器   /   首次写入',font=('Microsoft YaHei UI',17,'bold'),fg='white',bg='#112745').pack(anchor='w')
    tk.Label(panel,text='ESP32-S3     ·     USB 与蓝牙     ·     程序文件已校验',fg='#7efadd',bg='#112745').pack(anchor='w',pady=(6,0))
    body=tk.Frame(root,bg='#f2f6f9',padx=28,pady=22)
    body.pack(fill='x')
    def label(s,color='#203953'):
        w=tk.Label(body,text=s,anchor='w',justify='left',fg=color,bg='#f2f6f9')
        w.pack(anchor='w')
        return w
    label('只连接待写入的空闲开发板。请先关掉游戏和串口监视器。')
    label('使用 USB 数据线，点“查找端口”后手动选择新出现的端口。')
    row=tk.Frame(body,bg='#f2f6f9')
    row.pack(fill='x',pady=(15,12))
    choices=ttk.Combobox(row,state='readonly',width=45)
    choices.pack(side='left',fill='x',expand=True)
    checked=tk.BooleanVar(value=False)
    def refresh():
        choices.set('')
        checked.set(False)
        ports.clear()
        ports.extend(p for p in list_ports.comports() if p.vid is not None and re.fullmatch('COM[0-9]+',p.device))
        choices['values']=[p.device+'  ·  '+str(p.description) for p in ports]
        status['text']='请选择刚刚接入的板子。' if ports else '没有发现 USB 端口。请检查数据线、驱动或按说明进入下载模式。'
    scan=ttk.Button(row,text='查找端口',command=refresh)
    scan.pack(side='right',padx=(12,0))
    box=tk.Checkbutton(body,variable=checked,text='已核对端口，确认是支持 DIO 80 MHz 的四线闪存 ESP32-S3 空闲板',bg='#f2f6f9',activebackground='#f2f6f9',fg='#203953')
    box.pack(anchor='w')
    choices.bind('<<ComboboxSelected>>',lambda e:checked.set(False))
    label('检查时开发板会重启。完整备份通过后，还会单独询问是否覆盖。','#52657b')
    def confirm(detail,backup):
        return messagebox.askyesno('最后确认  ·  是否覆盖原程序？',detail+'\n\n完整备份已通过校验，保存在\n'+str(backup)+'\n\n继续将覆盖原程序和部分设置。请确认上方是目标板。\n现在写入坐垫程序吗？',default='no',icon='warning',parent=root)
    def finish(msg):
        nonlocal busy
        busy=False
        checked.set(False)
        controls('normal')
        choices.set('')
        status['text']=msg
    def controls(state):
        for w in [scan,box,start]:w['state']=state
        choices['state']='readonly' if state=='normal' else state
    def run(p):
        try:
            fresh=list_ports.comports()
            ensure(any((q.device,q.vid,q.pid,q.serial_number,q.location)==(p.device,p.vid,p.pid,p.serial_number,p.location) for q in fresh),'端口已变化，请重新查找。')
            result=install(esptool,p.device,FIRMWARE,BACKUPS,lambda s:status.configure(text=s),confirm)
        except Exception as exc:
            result='操作未完成。请检查板子、数据线和端口，按 RESET 后重试。'
            messagebox.showerror('已停止',result+'\n\n'+str(exc)[:320]+'\n\n如已完成备份，请保留备份文件。',parent=root)
        root.after(0,finish,result)
    def begin():
        nonlocal busy
        i=choices.current()
        if busy or i<0 or not checked.get():
            status['text']='请先选择端口，再勾选确认。'
            return
        busy=True
        controls('disabled')
        threading.Thread(target=run,args=(ports[i],)).start()
    start=tk.Button(body,text='检查开发板并完整备份',command=begin,fg='white',bg='#006e60',activebackground='#005e53',activeforeground='white',relief='flat',pady=9)
    start.pack(fill='x',pady=(14,14))
    status=label('等你选择端口。未连接任何开发板。','#006e60')
    status.configure(wraplength=530)
    def backups():
        if BACKUPS.is_dir():os.startfile(BACKUPS)
        else:status.configure(text='尚未创建本机备份。')
    ttk.Button(body,text='打开备份文件夹',command=backups).pack(anchor='w',pady=(12,0))
    root.protocol('WM_DELETE_WINDOW',lambda:messagebox.showinfo('正在操作','请等当前操作结束，避免损坏板上程序。',parent=root) if busy else root.destroy())
    root.mainloop()

if __name__=='__main__':main()
