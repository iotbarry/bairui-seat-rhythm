"""Build Windows x64 standalone. python build.py [--stub] [--icon my.ico]"""
import argparse, os, subprocess, sys
from pathlib import Path
here=Path(__file__).resolve().parent
os.chdir(here)
parser=argparse.ArgumentParser()
parser.add_argument('--stub',action='store_true')
parser.add_argument('--icon',default='../app.ico')
parser.add_argument('--name',default='BaiRui-Seat')
args=parser.parse_args()
assets=here/'stub' if args.stub else (here.parent/'public')
if not (assets/'index.html').is_file(): sys.exit(f'Missing {assets}/index.html')
icon=Path(args.icon).resolve()
cmd=[sys.executable,'-m','PyInstaller','--noconfirm','--onefile','--windowed','--noupx',
 '--log-level','WARN','--name',args.name,'--distpath',str(here),
 '--add-data',str(assets)+';public','--collect-data','webview',
 '--hidden-import','webview.platforms.edgechromium','--hidden-import','webview.platforms.winforms',
 '--hidden-import','bleak.backends.winrt.client','--hidden-import','bleak.backends.winrt.scanner',
 '--hidden-import','serial.tools.list_ports_windows','--hidden-import','_cffi_backend',
 '--collect-submodules','winrt','--collect-submodules','winrt.windows',
 '--exclude-module','numpy','--exclude-module','scipy','--exclude-module','matplotlib',
 '--exclude-module','tkinter','--exclude-module','PyQt5','--exclude-module','PyQt6',
 '--exclude-module','pandas','--exclude-module','PySide6','--exclude-module','wx',
 '--exclude-module','PIL','--exclude-module','pytest','--exclude-module','IPython']
if icon.is_file():cmd.extend(['--icon',str(icon),'--add-data',str(icon)+';icons'])
cmd.append('desktop.py')
subprocess.run(cmd,check=True)
exe=here/(args.name+'.exe')
print('Complete:',exe,exe.stat().st_size)
