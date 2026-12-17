"""Windows only. --check runs an invisible local startup test without device access."""
import os,sys,time,threading,traceback,ctypes
from pathlib import Path
import webview
from seat import Seat,script
ROOT=Path(__file__).resolve().parent
ASSETS=ROOT/'public' if getattr(sys,'frozen',False) else ROOT.parent/'public'
if not ASSETS.exists() or not (ASSETS/'index.html').exists():ASSETS=ROOT/'stub'
TITLE='在工位悄悄提肛，惊艳所有人'
ORIGIN='bairui-seat.invalid'
URL='https://'+ORIGIN+'/index.html'
CHECK='--check' in sys.argv
result=1
def report(*args):
    if CHECK:
        if not getattr(sys,'frozen',False):print(*args,flush=True)
        else:
            with (Path(sys.executable).parent/'startup-check.log').open('a',encoding='utf-8') as f:print(*args,file=f)

def main():
    import webview.platforms.winforms as wf
    if wf.renderer!='edgechromium':raise RuntimeError('WebView2 runtime is missing.')
    from Microsoft.Web.WebView2.Core import CoreWebView2HostResourceAccessKind
    from System.Windows.Forms import Screen
    from System.Drawing import Size
    webview.settings['OPEN_EXTERNAL_LINKS_IN_BROWSER']=False
    webview.settings['ALLOW_FILE_URLS']=False
    api=Seat(lambda event,data:win.run_js(script(event,data)))
    if CHECK:
        api.ports=lambda:[]
        api.scan=lambda:[]
        api.connect=lambda kind,id:False
    icons=list((ROOT/'icons').glob('*.ico'))
    win=webview.create_window(TITLE,url=URL,js_api=api,width=1000,height=820,min_size=(380,560),
                              hidden=False,background_color='#050C1F')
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
        control.CoreWebView2InitializationCompleted-=form.browser.on_webview_ready
        control.CoreWebView2InitializationCompleted+=ready
        control.CoreWebView2InitializationCompleted+=form.browser.on_webview_ready
    win.events.before_show+=setup
    def test():
        global result
        try:
            report('Testing')
            import bleak.backends.winrt.client,bleak.backends.winrt.scanner
            report('Bluetooth and serial modules loaded')
            if not win.events.loaded.wait(14):raise TimeoutError('Timeout')
            for i in range(48):
                state=win.evaluate_js("""(()=>({u:location.href, status:document.body.dataset.status||'', 
                api:Object.keys(window.pywebview?.api||{}),nodes:document.body.children.length, 
                stub:!!document.querySelector('[src="tone.mp3"]'),
                imgs:Array.from(document.images).map(x=>x.naturalWidth)}))()""")
                if state and state['nodes']>0 and len(state['api'])>=4 and state['status']=='ok':break
                time.sleep(.125)
            report(state)
            assert state['u']==URL and state['nodes']>0
            assert set(('ports','scan','connect','disconnect'))<=set(state['api'])
            assert state['status']=='ok'
            if not state['stub']:
                win.run_js("document.getElementById('song').muted=true;document.getElementById('follow').click()")
                time.sleep(1.8)
                info=win.evaluate_js("""(()=>{let a=document.getElementById('song');return {title:document.getElementById('playTitle').textContent,
                 hidden:document.hidden, url:a.currentSrc.slice(0,10), audio:a.readyState,paused:a.paused,duration:a.duration,now:a.currentTime,bridge:!!window.hostSeat,err:a.error?.message||''}})()""")
                report(info)
                assert info['bridge'] and info['duration'] and 119.95<info['duration']<120.15 and info['now']>0
                win.run_js("document.getElementById('return').click();document.getElementById('challenge').click()")
                assert win.evaluate_js("window.SeatPad.isOpen")
                win.run_js("window.SeatPad.close();document.getElementById('monitor').click()")
                assert win.evaluate_js("document.getElementById('playTitle').textContent")=='菊花开合'
                report('Game, audio, seat panel, flower ready')
            win.run_js("window.__seatTest=0;window.addEventListener('seat-data', e=>{window.__seatTest=e.detail},{once:true})")
            win.run_js(script('seat-data','BR1,13,1,2514\n'))
            assert win.evaluate_js('window.__seatTest')=='BR1,13,1,2514\n'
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
    try:webview.start(gui='edgechromium',private_mode=True,icon=str(icons[0]) if icons else None)
    finally:api._close()
if __name__=='__main__':
    try:main()
    except Exception:
        report(traceback.format_exc())
        if not CHECK:ctypes.windll.user32.MessageBoxW(0,'游戏启动失败。请确认已安装 Microsoft Edge WebView2 运行时和 .NET Framework 4.8。',TITLE,16)
        sys.exit(1)
    sys.exit(result if CHECK else 0)



