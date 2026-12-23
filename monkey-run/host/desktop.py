"""Windows only. --check runs an invisible local startup test without device access."""
import os,sys,time,threading,traceback,ctypes
from pathlib import Path
import webview
from seat import Seat,script
ROOT=Path(__file__).resolve().parent
ASSETS=ROOT/'public' if getattr(sys,'frozen',False) else ROOT.parent/'public'
TITLE='小猿快跑 · 程序猿白瑞'
ORIGIN='monkey-run.invalid'
URL='https://'+ORIGIN+'/index.html'
CHECK='--check' in sys.argv
result=1

class MockSeat:
    """Only constructed for --check. Never discover or open real hardware."""
    def __init__(self):
        self._connected=threading.Event()
    def ports(self):return [{'id':'COM999','name':'COM999 · Test'}]
    def scan(self):return []
    def connect(self,kind,id):
        if not (kind=='usb' and id=='COM999'):return False
        self._connected.set()
        return True
    def disconnect(self):
        self._connected.clear()
        return True
    def _close(self):self.disconnect()

def report(*args):
    if CHECK:
        if not getattr(sys,'frozen',False):print(*args,flush=True)
        else:
            with (Path(sys.executable).parent/'startup-check.log').open('a',encoding='utf-8') as f:print(*args,file=f)

def main():
    if not (ASSETS/'index.html').is_file():raise FileNotFoundError(ASSETS/'index.html')
    import webview.platforms.winforms as wf
    if wf.renderer!='edgechromium':raise RuntimeError('WebView2 runtime is missing.')
    from Microsoft.Web.WebView2.Core import CoreWebView2HostResourceAccessKind
    from System.Windows.Forms import Screen
    from System.Drawing import Size
    webview.settings['OPEN_EXTERNAL_LINKS_IN_BROWSER']=False
    webview.settings['ALLOW_FILE_URLS']=False
    closing=threading.Event()
    api=MockSeat() if CHECK else Seat(lambda event,data:None if closing.is_set() else win.run_js(script(event,data)))
    icons=list((ROOT/'icons').glob('*.ico'))
    win=webview.create_window(TITLE,url=URL,js_api=api,width=412 if '--portrait' in sys.argv else 1160,height=730,min_size=(380,470),
                              hidden=False,background_color='#0c2830',focus=not CHECK)
    def setup():
        form=win.native
        if CHECK:
            form.Opacity=0.0
            form.Left=-9000
        area=Screen.PrimaryScreen.WorkingArea
        form.Size=Size(min(form.Width,area.Width-12),min(form.Height,area.Height-12))
        control=form.browser.webview
        control.AllowExternalDrop=False
        def nav(sender,args):
            if str(args.Uri).split('#')[0]!=URL:
                args.Cancel=True
        def request(sender,args):
            uri=str(args.Request.Uri)
            if not uri.startswith(('https://'+ORIGIN+'/','blob:https://'+ORIGIN+'/','data:')):
                args.Response=sender.Environment.CreateWebResourceResponse(None,403,'Blocked', '')
        def ready(sender,args):
            try:
                if not args.IsSuccess:raise RuntimeError('WebView2 startup failed.')
                core=sender.CoreWebView2
                core.SetVirtualHostNameToFolderMapping(ORIGIN,str(ASSETS),CoreWebView2HostResourceAccessKind.DenyCors)
                core.WebResourceRequested+=request
                core.FrameNavigationStarting+=nav
                core.Settings.AreDefaultScriptDialogsEnabled=False
                report('Ready',form.Width,form.Height)
            except Exception:
                report(traceback.format_exc())
                form.Close()
        control.NavigationStarting+=nav
        def focus_game(sender,args):
            if args.IsSuccess and not CHECK and form.ContainsFocus:
                control.Focus()
        control.NavigationCompleted+=focus_game
        control.CoreWebView2InitializationCompleted-=form.browser.on_webview_ready
        control.CoreWebView2InitializationCompleted+=ready
        control.CoreWebView2InitializationCompleted+=form.browser.on_webview_ready
    win.events.before_show+=setup
    win.events.closing+=closing.set
    def test():
        global result
        try:
            report('Testing MonkeyRun with simulated input only')
            import bleak.backends.winrt.client,bleak.backends.winrt.scanner
            report('Bluetooth and serial modules loaded')
            if not win.events.loaded.wait(14):raise TimeoutError('Timeout')
            for i in range(48):
                state=win.evaluate_js("""(()=>({u:location.href, status:document.body.dataset.status||'',
                api:Object.keys(window.pywebview?.api||{}),world:!!document.querySelector('canvas#world'),
                pad:!!window.MonkeyPad, music:!!window.JungleMusic,hidden:document.hidden}))()""")
                if state and len(state['api'])>=4 and state['status']=='ok':break
                time.sleep(.125)
            report(state)
            assert state['u']==URL and state['world'] and state['pad'] and state['music']
            label=win.evaluate_js("document.querySelector('.read label').innerText")
            assert label=='提肛力度'
            report('Meter label',label)
            assert set(('ports','scan','connect','disconnect'))<=set(state['api'])
            assert state['status']=='ok'
            win.run_js("""window.__probe={jumps:0,connected:false};
              JungleMusic.setMuted(true);
              window.addEventListener('pad-jump',()=>{window.__probe.jumps++});
              MonkeyPad.connect('usb','COM999').then(()=>window.__probe.connected=true)
                .catch(e=>window.__probe.error=String(e));""")
            if not api._connected.wait(4):raise RuntimeError('Mock USB did not connect')
            seq=0
            def send(count,press=False):
                nonlocal seq
                for _ in range(count):
                    win.run_js(script('seat-data',f'BR1,{seq},{int(press)},{2500 if press else 120}\n'))
                    seq+=1
                    time.sleep(.020)
            def probe():
                return win.evaluate_js('({...window.__probe, ...MonkeyPad.status,hidden:document.hidden})')
            send(66)
            idle=probe()
            report('Calibrated',idle)
            assert idle['connected'] and idle['state']=='ready' and idle['baseline']==120 and idle['jumps']==0
            send(14,True)
            assert probe()['jumps']==1, 'First hold must produce one jump'
            def feedback():
                return win.evaluate_js("""(()=>{const text=id=>document.getElementById(id).textContent;
                  return [document.body.dataset.scene,text('action'),text('bloom'),Number(text('power')),text('source')];})()""")
            up=feedback()
            report('Real game, synthetic press',up)
            assert up[:3]==['run','夹紧','夹紧'] and up[3]>80 and up[4]=='坐垫压力'
            send(12)
            send(10,True)
            send(8)
            released=probe()
            report('Two simulated presses',released)
            assert released['jumps']==2 and not released['active']
            send(9)
            down=feedback()
            report('Real game, synthetic release',down)
            assert down[1:3]==['放松','绽放'] and down[3]<8
            win.run_js('MonkeyPad.disconnect()')
            for _ in range(40):
                if not api._connected.is_set():break
                time.sleep(.025)
            assert not api._connected.is_set() and probe()['state']=='off'
            # The first box now arrives during the input diagnostic. Verify collision
            # and restart explicitly before checking pause and resume in a new run.
            for _ in range(100):
                if feedback()[0]=='over':break
                time.sleep(.04)
            assert feedback()[0]=='over'
            time.sleep(.5)
            win.run_js("document.getElementById('resume').click()")
            assert feedback()[0]=='run'
            report('First collision and restart confirmed')
            win.run_js("""window.dispatchEvent(new KeyboardEvent('keydown',{key:'p'}))""")
            assert feedback()[0]=='pause'
            win.run_js("""window.dispatchEvent(new KeyboardEvent('keydown',{key:' '}));
                          window.dispatchEvent(new KeyboardEvent('keyup',{key:' '}))""")
            assert feedback()[0]=='run'
            result=0
            report('OK')
        except Exception:
            report(traceback.format_exc())
        finally:win.destroy()
    if CHECK:
        threading.Thread(target=test,daemon=True).start()
        def deadline():
            time.sleep(30)
            os._exit(12)
        threading.Thread(target=deadline,daemon=True).start()
    # Self-check never reads or modifies the player's saved settings or score.
    profile=Path(os.getenv('LOCALAPPDATA',Path.home()))/'BaiRui'/'MonkeyRun'/'WebView'
    try:webview.start(gui='edgechromium',private_mode=CHECK,storage_path=None if CHECK else str(profile),
                      icon=str(icons[0]) if icons else None)
    finally:api._close()
if __name__=='__main__':
    try:main()
    except Exception:
        report(traceback.format_exc())
        if not CHECK:ctypes.windll.user32.MessageBoxW(0,'游戏启动失败。请确认已安装 Microsoft Edge WebView2 运行时和 .NET Framework 4.8。',TITLE,16)
        sys.exit(1)
    sys.exit(result if CHECK else 0)



