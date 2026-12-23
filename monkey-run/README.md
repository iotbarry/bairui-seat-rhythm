# 小猿快跑

[在线跑一局](https://bairui.iot-time.com/seat/monkey/) · [Windows 版](https://github.com/iotbarry/bairui-seat-rhythm/releases/download/v1.1.0/monkey-run-windows.exe) · [摄像头模式](../CAMERA.txt) · [硬件](../hardware/)

夹紧起跳，松开后才能再次起跳。也能用空格、触屏和皱眉操作。用坐垫时先看 [1.1 版接线说明](../esp32-io15/README.txt)。

本目录是小猿快跑的桌面版工程。游戏内容在 [public](public/)，桌面与设备连接程序在 [host](host/)。在本目录运行以下命令可以测试输入、配乐和跑酷逻辑。

~~~sh
node --test tests/input.cjs tests/music.cjs tests/runner.cjs
~~~

[授权范围](../RIGHTS.md) · [组件说明](THIRD-PARTY.txt)
