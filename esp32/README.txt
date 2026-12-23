夹缝求生 · 工位提肛音游
ESP32-S3 游戏控制器　/　BaiRui-Seat　/　1.0

第一次需要把专用程序写进板子。之后接 USB 数据线或用蓝牙都能传信号，两种方式共用同一份程序。游戏不会自动改写开发板。

这是一只游戏手柄。示例中的薄膜开关只报告按下或松开。人一坐下，它可能会一直导通。先放桌上用手按着玩，最容易验证。要试坐姿互动，需另配能连续感应压力变化的传感器。即使接了连续压力片，换姿势也能让数值变化。得分不能证明提肛动作或力度，也不能用于诊断。


一、先认板子，断电接线

参照乐鑫 ESP32-S3-DevKitC-1。若用其他 S3 板，先看该板的引脚表，确认 GPIO4、5、6 没有被其他器件占用。按引脚名称接线，不按排针序号数。打开同目录wiring.svg可以看图。

示例开关为 XSENTEL 400 × 400 mm 蜘蛛网薄膜
  • 若薄膜带 SM2.54-2P 母端，请准备匹配的两针公头转接线。
  • 先把薄膜与其他电路分开，万用表电阻挡确认空载大于 1 MΩ，按压小于 80 Ω，松开恢复。若实际商品不一致，先核对供应商说明。
  • 一根线接 GPIO5，另一根接 GND。确认是无源开关后两线可互换。板内已开启上拉。不要给薄膜另外供电，尤其不要把 19 V 接入板子。
  • 只有薄膜时不需要装另一块传感器。程序给 GPIO4 开了内置下拉，可加一只 10 kΩ 电阻从 GPIO4 接 GND，减少干扰。游戏选择“薄膜开关 · 手按”。

可选的连续压力片
  • 下述接法只适合受压后阻值下降的两线无源压敏电阻片（FSR），不适用于通断开关、称重电桥或带电压输出的模块。
  • 从板上 3V3 接 2.2 kΩ 电阻，再接压敏电阻片，再接 GPIO4。从 GPIO4 接一只 10 kΩ 电阻到 GND，再并一只 100 nF 陶瓷电容，尽量靠近板子。不要接 5 V。
  • 这组电阻是试验起点。按 3.3 V 估算，忽略内部下拉，即使压敏片阻值降到零，GPIO4 也约为 2.70 V。片子要能承受所放位置的实际载荷，并在静坐时还有变化余量。坐上去数值不再变化就换量程或位置。
  • 控制板、接头、焊点和电源固定在椅子外，做好绝缘与拉力保护，线避开椅轮。感应片平铺在干燥的绝缘坐垫下，不要把电线、电极或裸露器件直接接触皮肤。手按测试通过后再试。


二、只需写入一次　｜　图形助手或手动写入任选一种

先确认板子没有需要保留的项目。写入会覆盖旧程序及部分设置。使用专用、未加密的开发板，有旧数据先备份。遇到安全启动、加密、型号不符等提示立即停止。不要强制刷写。

可选的 Windows 图形助手

需要 64 位 Python 3.12（含 Tk 图形界面）及 esptool 5.6。关闭游戏和串口监视器，将压缩包完整解压后在 README.txt 所在目录打开 PowerShell，逐条执行下面三行。第一行创建独立环境，第二行联网安装依赖，第三行打开助手。下次只需运行第三行。

   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install esptool==5.6.0
   .\.venv\Scripts\python.exe -I -B seat_setup.pyw

仅连接一块空闲的 ESP32-S3。保持 seat_setup.pyw 和 BaiRui-Seat-S3.bin 在同一文件夹。手动查找并核对新出现的端口，确认开发板符合选项后，先检查并完整备份。确认覆盖才会开始写入，请等待核对成功再重启开发板。如果不确定是否选对，点“否”。备份可能含旧配置，请自行保管。工具不适用时可选以下办法。

供开发者使用的 Launcher.cs 是可选启动器源码。它使用 Windows 默认路径下为当前用户安装的 Python 3.12，需要提前在该解释器中安装 esptool 5.6.0。若使用上面的独立环境，无需编译此启动器。使用 .NET Framework 编译时，请保持 seat_setup.pyw 原始换行和编码，启动器会核对脚本内容。

   & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /codepage:65001 /out:SeatSetup.exe Launcher.cs

办法 A　使用已编译的 BaiRui-Seat-S3.bin

适用于支持 DIO 80 MHz、带至少 4 MB 普通四线闪存的 ESP32-S3 开发板。无需外部内存。八线闪存、特殊板卡请按厂商资料改用办法 B。不要把这个文件写进 ESP32、S2、C3 等其他芯片。

1. 关闭游戏和串口监视器，接上支持传数据的 USB 线。在设备管理器中确认新出现的端口。首次无法识别时，按住 BOOT，轻按并松开 RESET，再松开 BOOT，重新查看端口。
2. 在本文件夹打开终端。以下示例使用 esptool 5，先把每行的 COM7 改成实际端口。每行分别操作，先看上一步是否成功。

   esptool --chip esp32s3 -p COM7 flash-id

3. 确认芯片和容量无误后备份。若已有 seat-backup.bin，请换新文件名。备份仅自己保管。

   esptool --chip esp32s3 -p COM7 -b 460800 read-flash 0 ALL seat-backup.bin

4. 确认备份成功，且文件大小与实际闪存容量一致，再写入。程序已合并，起始地址是 0x0。无需整片擦除。

   esptool --chip esp32s3 -p COM7 -b 460800 write-flash 0x0 BaiRui-Seat-S3.bin

5. 等成功校验后轻按一次 RESET。若找不到 esptool，用办法 B。若线材不稳定，可把 460800 改为 115200。

办法 B　用 Arduino IDE 打开 SeatRhythm 文件夹中的 SeatRhythm.ino

本次已用乐鑫 esp32 开发板包 3.3.12 编译，使用板包自带的 BLE 库，保留同目录 SeatSignal.h。普通 S3 开发板按以下设置，选中对应端口后点击上传。首次完成后按一下 RESET。

   Board                 ESP32S3 Dev Module
   USB Mode              Hardware CDC and JTAG
   USB CDC On Boot       Enabled
   Upload Mode           UART0 / Hardware CDC
   Flash Mode            DIO 80MHz
   Flash Size            4MB（预编译版本只用前 4 MB）
   Partition Scheme      Huge APP (3MB No OTA/1MB SPIFFS)
   PSRAM                 Disabled

若板子使用八线闪存，需要按该板厂商的选项调整闪存模式与容量，保留上面的 USB 设置。改用其他板型还需要确认引脚映射。


三、平时怎么玩

USB 有线
  • 只插一条数据线。DevKitC-1 的原生 USB 口或板载 USB 转串口均可。关闭 Arduino 串口监视器，在游戏里打开“连接坐垫”，选“USB 连接”。多台设备时选本板对应的 COM 口。若无端口，先换线或检查该板的 USB 转串口驱动。
  • 如果只想用有线，断电后将 GPIO6 接到 GND 再上电，板子就不启动蓝牙。要恢复蓝牙，断电拆掉这根线，再通电。

蓝牙无线
  • GPIO6 留空。用合适的 USB 电源给板子供电，打开电脑蓝牙，进入游戏选“蓝牙连接”，找 BaiRui-Seat。一次只让一台设备连接。无线时开发板仍需要供电。
  • 板子会广播名称，订阅后才发送读数。当前未设配对密码，附近设备可能先连上并读取信号。只在可信环境使用。如果连接不上，先断开其他设备的连接，等几秒后重新搜索。用完断电。

两种方式在游戏中任选一种，换连接或换坐姿后重新校准。
  • 手按模式　选“薄膜开关 · 手按”，看实时状态能否随手指按压和松开切换。点“开始校准”，照提示按两次并松开。通过后返回游戏。若坐下后一直显示按住，这块垫子只能显示是否受压，不具备连续动作数据。
  • 连续压力　选“连续压力 · 试验”。先自然放松，再按提示轻轻尝试并放松，打字时也检查误触。若放松、打字、挪动身体也被当作动作，先停用坐垫闯关，改用跟练模式。不要为了触发而加大力度。
  • 不出读数时，先确认已写入对应程序、选对端口、串口未被其他窗口占用。若连接中断或持续按住，松开、重连并按页面提示重新校准。


四、给后续调试用

原生 USB、板载串口和蓝牙都用同一格式。串口 115200，8N1。蓝牙采用 BLE 通知，无需向板子发送命令。开机默认可用蓝牙，断开后重新广播。
   设备　BaiRui-Seat
   服务　6e400001-b5a3-f393-e0a9-e50e24dcca9e
   通知　6e400003-b5a3-f393-e0a9-e50e24dcca9e
   示例　BR1,13,1,2514

每行以 LF 结束，目标每秒 50 行。四列依次为版本、循环序号 0 至 65535、开关状态 0 或 1、压力输入读数 0 至 4095。读数只是电信号，不能换算成肌力。开关做了 16 毫秒防抖，压力每次取 8 个值，去掉最高和最低再求平均。

验证范围　已编译并检查启动程序、分区和主程序。已用模拟信号检查三路发送、断连、短暂抖动、计数回绕及仅 USB 模式。尚未接入真实板子和坐垫，也没有验证实际蓝牙距离、延时或能否区分坐姿动作。

合并文件大小　670304 字节
SHA-256　bb7622b3731792e8599f6c97e3866889dfa33c3d79e04b79db1a06993e628633

乐鑫资料
开发板和引脚　https://docs.espressif.com/projects/esp-idf/en/v5.0/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html
原生 USB　https://docs.espressif.com/projects/arduino-esp32/en/latest/tutorials/cdc_dfu_flash.html
蓝牙通知　https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ble.html
模拟输入　https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html
降低测量噪声　https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/adc/adc_calibration.html
备份与写入　https://docs.espressif.com/projects/esptool/en/latest/esp32s3/esptool/basic-commands.html
