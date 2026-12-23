# 夹缝求生 · 工位提肛音游

**使用压力模块之前，先选对接线。**

- 实机用过的 1.1 版为 AO 接 IO15、DO 接 IO16。见 [源码、接线与烧录说明](esp32-io15/README.txt)。公开固件由原源码重新编译，尚未上板复测。
- 下文的 esp32 文件夹、接线图和首次写入助手仅供 1.0 版 IO4 / IO5 使用。请勿混用。
- [下载 3D 打印文件与装配图纸](https://bairui.iot-time.com/seat/downloads/#hardware)。目前支持压力输入，暂不支持马达回振。


桌面游戏与坐垫开发说明　·　程序猿白瑞

跟练两分钟，极速挑战三关共六十组。坐稳、正常呼吸，花合时夹紧，花开时放松。有不适就停下。游戏只根据坐垫受压信号和节奏判分，无法判断肌肉实际收缩或肌力。

## 先玩一局

- 在 Windows 10 或 11 的 64 位系统上打开下载的 seat-windows.exe。请使用装有 Microsoft Edge WebView2 运行时和 .NET Framework 4.8 的环境。仅游玩无需安装 Python。
- **跟着练** 直接播放两分钟动画和音乐，不连接坐垫，不计分。
- **菊花开合** 未接设备时可看演示。连接并通过校准后，花朵跟随手按开关或相对压力变化。
- **游戏挑战** 使用刷好本项目程序的 ESP32-S3。选 USB 连接或蓝牙连接，选好输入类型，再按提示校准。踩准金条开始和结束的时间才算命中一组。极速挑战六十组中命中四十五组通关，力度不加分。

三关分别为提肛小白、提肛达人和提肛狂魔。极速挑战依次为每分钟 156、168、180 拍。跟练保留每分钟 90、120、150 拍。

## 看懂项目

| 位置 | 用途 |
| --- | --- |
| [host](host/) | Windows 桌面窗口、串口、蓝牙、模拟测试和打包脚本 |
| [public](public/) | 桌面版内嵌界面、动画、闯关判定、图片与最终游戏音轨 |
| [esp32-io15](esp32-io15/) | 1.1 实机源码、重新编译的固件与接线说明 |
| [esp32](esp32/) | 仅适用于 1.0 的 坐垫程序、接线图、固件、首次写入助手和模拟测试 |
| [music](music/) | 原创音乐《升空》的生成脚本、动作音效和混音脚本 |
| [tests](tests/) | 节拍判定和 ESP32-S3 模拟测试 |
| [THIRD-PARTY.txt](THIRD-PARTY.txt) | 第三方组件说明 |

## 改动后重新打包

在本目录打开 PowerShell，使用 64 位 Python 3.12。以下命令单独创建一个工作环境。打包前请确认 public 里只有准备随游戏公开的文件。

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r host\requirements.txt
.\.venv\Scripts\python.exe host\test_seat.py
.\.venv\Scripts\python.exe host\build.py
$p = Start-Process -FilePath .\host\BaiRui-Seat.exe -ArgumentList '--check' -Wait -PassThru -WindowStyle Hidden
$p.ExitCode
Get-Content -Encoding UTF8 host\startup-check.log -Tail 8
~~~

运行生成的 host/BaiRui-Seat.exe 即可。自检退出值为 0 且日志末行显示 OK，表示模拟数据、主界面和音乐已加载。自检不搜索或连接真实设备。若仅修改界面，可先运行 `.\.venv\Scripts\python.exe host\desktop.py` 预览。安装 Node.js 后，还可以运行 `node tests/judge.test.js` 检查节拍边界、重复触发和命中统计。

## 更改音乐和动作提示

public/game.mp3 是桌面游戏已使用的完整音轨。重做音乐属于选做步骤，需把带 libmp3lame 的 FFmpeg 加到命令搜索路径。

~~~powershell
.\.venv\Scripts\python.exe -m pip install -r music\requirements.txt
.\.venv\Scripts\python.exe music\score.py
.\.venv\Scripts\python.exe music\mix.py
~~~

score.py 合成 120 秒的双声道器乐，结果为 music/game.wav 和 music/game.mp3。mix.py 叠加提示音并生成 music/mix/game.mp3、game.wav 和口令字幕。默认不附单独语音文件，自制版没有人声。若要加自己的配音，把录音放在 music/v/，文件名和内容对应如下。

| 文件 | 口令用途 |
| --- | --- |
| ready.mp3 | 开场提醒 |
| up.mp3、hold.mp3、down.mp3 | 夹紧、轻轻夹紧、放松 |
| breathe.mp3 | 放松肩膀、自然呼吸 |
| city.mp3、space.mp3 | 第二关和第三关预告 |
| meeting.mp3 | 临时开会的小插曲 |
| end.mp3 | 结束提醒 |

不提供的录音会自动跳过。确认音乐长度和动作同步后再用新音轨替换 public/game.mp3 并重新打包。调整节拍时需同步修改 public/stage.js 和 music/mix.py 中的 notes。成品中的提示为合成语音，包内没有语音模型。

## 接入硬件

使用 IO15、IO16 请先看 [1.1 接线及写入说明](esp32-io15/README.txt)。仅使用旧版 IO4、IO5 时才看 [1.0 接线图](esp32/wiring.svg) 和 [旧版写入说明](esp32/README.txt)。刷写会覆盖旧程序，使用空闲、未加密的 ESP32-S3 板并备份。薄膜开关只支持按压和松开，先用手试。连续压力实验需要另配合适的压敏电阻片。板子和坐垫尚未完成实物联调。

游戏不保存本次读数。蓝牙默认没有配对密码，附近设备可能抢先连接，只在可信环境打开。只用 USB 时，可按照接线说明关闭无线传输。

## 进行模拟测试

本节所列写入工具与 C++ 模拟测试对应 IO4 / IO5 旧版。

- 在 esp32 目录运行 `python mock_test.py`，使用模拟板检查首次写入的确认、备份、设备变化和错误停止逻辑。测试不会打开真实端口。
- 在项目根目录用支持 C++17 的 g++ 运行以下命令，模拟寄存器、USB 与蓝牙通知。两次执行分别检查无线可用和仅 USB 的行为。

~~~powershell
g++ -std=c++17 -Itests/mock tests/test.cpp -o tests/check.exe
.\tests\check.exe
.\tests\check.exe usb
~~~

本项目独立的测试脚本构造假数据，测试通过不能证明实物能识别坐姿动作。各第三方组件遵循自身条款。游戏名称、品牌、美术、配乐和语音不随第三方许可一并授权。
