# 夹缝求生 · 工位提肛音游

别人用空格键打节奏，我把空格键装到了办公椅上。

[在线玩一局](https://bairui.iot-time.com/seat/) · [小猿快跑](https://bairui.iot-time.com/seat/monkey/) · [下载 Windows 版](https://github.com/iotbarry/bairui-seat-rhythm/releases/latest) · [白瑞的世界](https://bairui.iot-time.com/seat/downloads/?v=pad11#hardware)

**[项目视频 · 白瑞本人配音](https://github.com/iotbarry/bairui-seat-rhythm/releases/tag/video-v1)**　[抖音竖版](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/video-v1/seat-rhythm-douyin.mp4) · [B 站横版](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/video-v1/seat-rhythm-bilibili.mp4) · [原声](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/video-v1/seat-rhythm-voice.m4a) · [中文字幕](video/seat-rhythm-zh-CN.srt)

![夹缝求生游戏画面](web/downloads/seat-preview.webp)

## 先玩一局

- **极速挑战**　金条到线时按住，结束时松开。两次都踩准才算命中一组。每关 20 组，三关共 60 组，命中 45 组通关。提肛小白、提肛达人、提肛狂魔依次为每分钟 156、168、180 拍。
- **跟着练**　不需要设备，花合时夹紧，花开时放松。两分钟不计分，自然呼吸，不舒服就停。
- **摄像头模式**　按[摄像头说明](CAMERA.txt)分别采集放松和皱眉的表情，再用皱眉代替按键。识别在本机进行。不开摄像头也能用空格或触屏玩。
- **小猿快跑**　夹紧起跳，放松后才能再跳一次。也可以按空格、点屏幕或者皱眉。

## 把办公椅变成游戏手柄

| 要做什么 | 直接下载 | 看源码和说明 |
| --- | --- | --- |
| 一盘打印坐垫中芯 | [完整打印包](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/v1.1.0/seat-3d.zip) · [可编辑 3MF](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/v1.1.0/seat-3d.3mf) | [打样与装配](hardware/) · [修改尺寸](hardware/03_改尺寸/) |
| 给 ESP32-S3 接 3.3 V 压力模块 | [实机源码与固件 1.1](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/v1.1.0/seat-s3-io15.zip) | [AO 接 IO15，DO 接 IO16](esp32-io15/README.txt) · [原始源码](esp32-io15/SeatRhythm/) |
| 继续使用 IO4、IO5 接线 | [旧版 1.0 套件](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/v1.1.0/seat-s3.zip) | [接线图](esp32/wiring.svg) · [旧版说明](esp32/README.txt) |

![拓竹 A1 一盘四个装配件、三个试片](hardware/seat-plate.webp)

拓竹 A1，0.4 mm 喷嘴，TPU 95A。四个装配件和三个试片同盘，切片预计用料 46.65 克，耗时 3 小时 48 分钟。模型还没有实印、试坐或验证承重，先做桌面测试，别直接坐在裸露中芯上。

1. 根据模块选对版本，确认开发板型号和分区，写入前做好备份。旧版写入工具仅供 1.0 使用。
2. 用电脑上的 Chrome 或 Edge 打开[连接坐垫](https://bairui.iot-time.com/seat/?connect=1)，或启动 Windows 版。选择 USB 串口或蓝牙设备 `BaiRui-Seat`。
3. 选择对应的信号类型，按提示校准。先看“菊花开合”能否随按压和松开变化，再开始挑战。蓝牙默认无配对密码，仅在可信环境中使用。

**已验证的部分**　1.1 源码在原 ESP32-S3 实机上使用过，USB 和蓝牙同时收到的 1,636 帧数据逐条一致。公开固件从同一份源码重新编译，去掉了本机目录信息，尚未上板复测。当前只支持压力信号输入，暂不支持马达回振。

两线蜘蛛网开关膜只能报告通断，持续坐压时可能一直导通。它没有 AO、DO 输出。姿势和重心都会影响压力，坐垫和皱眉都无法确认实际肌肉动作或肌力。

## 自己改一改

在仓库根目录运行以下命令，用浏览器打开 [本地游戏](http://localhost:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

[网页版](web/) · [桌面版制作说明](DESKTOP.md) · [小猿快跑](monkey-run/) · [网页与判分自测](tests/README.md) · [摄像头说明](CAMERA.txt)

网页本地试玩无需连接硬件。对外托管请使用 HTTPS。报告问题时，请说明系统、浏览器、模式和复现步骤，不要上传身体数据或设备标识。

## 授权

自编的游戏、控制器固件和建模代码采用 [MIT 许可证](LICENSE)。商用、修改和分发时，请保留版权和许可声明。音乐、美术、语音、品牌、成品文件及第三方组件分别见[授权范围](RIGHTS.md)和[第三方组件说明](THIRD-PARTY.txt)。

欢迎办公椅厂家尽快联系合作。
