# 在工位悄悄提肛，惊艳所有人

别人拿键盘敲节奏，我给办公椅装了个按键。上班没带坐垫？点开网页，一样能跟着飞两分钟。

[在线体验](https://bairui-world.vercel.app/seat/) · [电脑软件下载与硬件资料](https://bairui-world.vercel.app/seat/downloads/) · [发行版](https://github.com/iotbarry/bairui-seat-rhythm/releases/latest) · [程序猿白瑞的作品](https://bairui-world.vercel.app/#inventions)

![工位音游第一关，跟随花瓣开合，飞过云端赛道](web/downloads/seat-preview.webp)

## 怎么玩

- **跟着练**　不需要设备。花合轻提，花开放松。自然呼吸，不舒服就停下。跟练没有分数。
- **菊花开合**　未连接时可以看演示。连接坐垫并校准后，花瓣跟随按键或相对压力变化。
- **游戏挑战**　金条到线时触发，结束时松开。起落都对才算一组。十组里命中六组过关，力度不加分。

| 关卡 | 配乐速度 | 玩法 |
|---|---|---|
| 提肛小白 | 90 BPM | 跟着提示找准开始和松开的时机 |
| 提肛达人 | 120 BPM | 注意长短变化，中途还有一场临时会议 |
| 提肛狂魔 | 150 BPM | 跟着画面走，不用每拍都按 |

## 怎么连接

第一次使用 ESP32-S3 请先读[接线与写入说明](esp32/README.txt)和[接线图](esp32/wiring.svg)。写入前先备份，并核对自己的板型。游戏不会自动刷写硬件。

1. 用电脑上的新版 Chrome 或 Edge 打开[连接坐垫](https://bairui-world.vercel.app/seat/?connect=1)。也可以使用 Windows 版。
2. 插入 USB 数据线并选择对应串口，或者从蓝牙列表中选择 `BaiRui-Seat`。一次用一种连接方式。
3. 根据实际接线选择开关或连续压力，按提示校准。校准后尝试「菊花开合」，确认信号正常再进行挑战。

XSENTEL 蜘蛛网薄膜是开关，只有按下和松开，坐上去可能一直导通。建议先放桌上用手试按。连续变化需要另配合适的压敏电阻片。姿势、重心都会影响读数，坐垫无法确认肌肉动作或测量肌力。

读数仅在本机处理。蓝牙没有配对密码，请在可信环境内开启，或按接线说明切换为仅 USB。软件已用模拟信号检查，真实坐垫与开发板尚未联调。

## 本地运行网页版

在项目根目录运行以下命令，然后用浏览器访问 [http://localhost:8000/](http://localhost:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

静态网页不需要安装其他依赖。对外部署请使用 HTTPS。网页的下载链接默认指向个人网站，替换成自己的地址即可独立托管。部分浏览器只支持跟练。

## 目录

| 文件 | 内容 |
|---|---|
| [web](web/) | 网页版、动画、音轨、蓝牙和串口连接、下载页 |
| [DESKTOP.md](DESKTOP.md) | 制作电脑版和重新编曲的说明 |
| [host](host/) 和 [public](public/) | Windows 程序及其内嵌游戏画面 |
| [esp32](esp32/) | 固件、接线图、写入工具和 ESP32-S3 程序 |
| [music](music/) | 原创配乐《升空》与混音脚本 |
| [tests](tests/) | [网页自检](tests/README.md)、评分和硬件模拟测试 |
| [THIRD-PARTY.txt](THIRD-PARTY.txt) | 第三方组件与许可说明 |

欢迎在 [Issues](https://github.com/iotbarry/bairui-seat-rhythm/issues) 反馈问题。请说明系统、浏览器、使用模式和复现步骤，不要上传个人身体数据或设备标识。

项目源码公开供查看。第三方组件按各自条款使用。项目名称、品牌、美术、音乐与提示音没有随第三方许可一并授权。

欢迎办公椅厂家尽快联系合作。

程序猿白瑞

