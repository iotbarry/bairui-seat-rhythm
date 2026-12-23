/*
  BaiRui-Seat 1.1 (AO15 + DO16, 3.3 V module) | ESP32-S3 Dev Module | Arduino-ESP32 3.3.12
  USB Mode = Hardware CDC and JTAG, USB CDC On Boot = Enabled.
  USB CDC + UART0 and BLE carry the same line, e.g. BR1,13,1,2514\n
  This is a game controller. It cannot identify muscle activity.
*/
#include <Arduino.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>
#include <atomic>
#include "SeatSignal.h"

#if !CONFIG_IDF_TARGET_ESP32S3
#error "Choose ESP32S3 Dev Module"
#endif
#if !ARDUINO_USB_CDC_ON_BOOT || !ARDUINO_USB_MODE
#error "Set USB Mode to Hardware CDC and JTAG, USB CDC On Boot to Enabled"
#endif

constexpr uint8_t kContactPin = 16; // Module DO (comparator), not a bare switch
constexpr uint8_t kPressed = HIGH;  // Matches the previously tested active-high board
constexpr uint8_t kAnalogPin = 15;  // Module AO, ADC2_CH4. Do not start Wi-Fi.
constexpr uint8_t kUsbOnlyPin = 6;  // Ground before power-up to disable radio
constexpr char kName[] = "BaiRui-Seat";
constexpr char kService[] = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
constexpr char kTx[] = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

seat::Contact contact;
seat::Clock frameClock;
uint16_t sequence = 0;
BLECharacteristic *tx = nullptr;
std::atomic<bool> linked{false};

class PeerEvents : public BLEServerCallbacks {
 public:
  void onConnect(BLEServer *) override { linked.store(true); }
  void onDisconnect(BLEServer *) override { linked.store(false); }
};
PeerEvents peers;

void beginRadio() {
  if (!BLEDevice::init(kName)) return;
  BLEServer *server = BLEDevice::createServer();
  if (!server) return;
  server->setCallbacks(&peers);
  server->advertiseOnDisconnect(true);
  BLEService *service = server->createService(kService);
  if (!service) return;
  tx = service->createCharacteristic(kTx, BLECharacteristic::PROPERTY_NOTIFY);
  if (!tx) return;
#if defined(CONFIG_BLUEDROID_ENABLED)
  tx->addDescriptor(new BLE2902());
#endif
  service->start();
  BLEAdvertising *adv = server->getAdvertising();
  adv->addServiceUUID(kService);
  adv->setScanResponse(true);  // Full name does not fit next to a 128-bit service ID.
  adv->start();
}

void setup() {
  Serial.begin(115200);      // S3 native USB Serial/JTAG
  Serial.setTxTimeoutMs(1);
  Serial0.begin(115200);     // Alternative port via the on-board USB/UART chip
  pinMode(kContactPin, INPUT);
  pinMode(kUsbOnlyPin, INPUT_PULLUP);
  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);
  (void)analogRead(kAnalogPin);  // Leave the module output unloaded.
  delay(10);
  if (digitalRead(kUsbOnlyPin) == HIGH) beginRadio();
  frameClock.prev = millis();
  contact.begin(digitalRead(kContactPin) == kPressed, frameClock.prev);
}

void loop() {
  const uint32_t now = millis();
  contact.sample(digitalRead(kContactPin) == kPressed, now);
  if (frameClock.due(now)) {
    uint16_t sample[8];
    for (auto &s : sample) s = analogRead(kAnalogPin);
    char line[seat::kLineCapacity];
    const int n = seat::format(line, sequence++, contact.active, seat::pressure(sample));
    if (n > 0) {
      const auto *bytes = reinterpret_cast<const uint8_t *>(line);
      // Do not wait for a USB host in wireless mode or let a closed port stall BLE.
      if (Serial && Serial.availableForWrite() >= n) Serial.write(bytes, n);
      if (Serial0.availableForWrite() >= n) Serial0.write(bytes, n);
      if (tx && linked.load()) {
        tx->setValue(bytes, n);
        tx->notify();  // Library checks whether the central has subscribed.
      }
    }
  }
  delay(2);
}
