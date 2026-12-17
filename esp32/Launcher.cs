using System;
using System.Windows.Forms;
using System.Diagnostics;
using System.IO;
using System.Security.Cryptography;
class Launcher {
  [STAThread] static void Main() {
    try {
      var dir=AppDomain.CurrentDomain.BaseDirectory;
      var py=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),@"Programs\Python\Python312\pythonw.exe");
      var script=Path.Combine(dir,"seat_setup.pyw");
      if(!File.Exists(py))throw new Exception("请安装当前用户版 Python 3.12，或按 README.txt 的方法手动启动。");
      using(var s=SHA256.Create()){
        if(!File.Exists(script)||BitConverter.ToString(s.ComputeHash(File.ReadAllBytes(script))).Replace("-","")!="E925BFF1504BA18EC46F29E2F11FFBB8B39E3DC76492102B136E0A5D1F2DDB27")
          throw new Exception("找不到原版 seat_setup.pyw。请完整解压后在同一目录运行。");
      }
      Process.Start(new ProcessStartInfo(py,"-I -B \""+script+"\""){UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(py)});
    } catch(Exception e){MessageBox.Show(e.Message,"首次写入助手");}
  }
}
