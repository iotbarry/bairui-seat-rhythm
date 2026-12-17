#pragma once
#include <cstdint>
#include <cassert>
#include <string>
#include <vector>
#include <cstdlib>
#define CONFIG_IDF_TARGET_ESP32S3 1
#define ARDUINO_USB_CDC_ON_BOOT 1
#define ARDUINO_USB_MODE 1
#ifndef TEST_BLUEDROID
#define CONFIG_BT_NIMBLE_ENABLED 1
#else
#define CONFIG_BLUEDROID_ENABLED 1
#endif
#define LOW 0
#define HIGH 1
#define INPUT_PULLUP 2
#define ADC_11db 3
using gpio_num_t = uint8_t;
uint32_t elapsed = 0;
bool pin5 = HIGH, pin6 = HIGH;
uint16_t adc = 1271;
uint32_t millis(){ return elapsed; }
void delay(unsigned t){ elapsed += t; }
bool digitalRead(unsigned pin){ assert(pin == 5 || pin == 6); return (pin == 5) ? pin5 : pin6; }
void pinMode(unsigned pin, int mode){ assert((pin == 5 || pin == 6) && mode == INPUT_PULLUP); }
void analogReadResolution(int width){ assert(width == 12); }
void analogSetAttenuation(int gain){ assert(gain == ADC_11db); }
void rtc_gpio_pulldown_en(gpio_num_t pin){ assert(pin == 4); }
uint16_t analogRead(unsigned pin){ assert(pin == 4); return adc; }
struct SerialMock {
  std::vector<std::string> lines;
  int room = 64;
  bool on = true;
  void begin(int baud){ assert(baud == 115200); }
  void setTxTimeoutMs(int ms){ assert(ms < 20); }
  int availableForWrite(){ return room; }
  void write(const uint8_t *p, int n){ assert(n <= room && n > 0 && on); lines.emplace_back((const char*)p, n); }
  operator bool(){ return on; }
};
SerialMock Serial, Serial0;

struct BLEServer;
struct BLEServerCallbacks {
  virtual void onConnect(BLEServer*) = 0;
  virtual void onDisconnect(BLEServer*) = 0;
};
struct BLE2902 {};
struct BLECharacteristic {
  std::vector<std::string> lines;
  static constexpr int PROPERTY_NOTIFY = 8;
  std::string data;
  #ifdef CONFIG_BT_NIMBLE_ENABLED
  bool registered = true;
  #else
  bool registered = false;
  #endif
  void addDescriptor(BLE2902 *p){ assert(p); registered=true; delete p; }
  void setValue(const uint8_t *p, int n){ assert(n<=20 && n>0); data.assign((const char*)p,n); }
  void notify(){ assert(registered); lines.push_back(data); }
};
struct BLEService {
  BLECharacteristic out;
  BLECharacteristic *createCharacteristic(std::string uuid,int flags){
    assert(uuid=="6e400003-b5a3-f393-e0a9-e50e24dcca9e" && flags == BLECharacteristic::PROPERTY_NOTIFY);
    return &out;
  }
  bool started=false;
  void start(){ started=true; }
};
struct BLEAdvertising {
  bool scan=false;
  bool started=false;
  void addServiceUUID(std::string id){ assert(id=="6e400001-b5a3-f393-e0a9-e50e24dcca9e"); }
  void setScanResponse(bool enabled){ scan=enabled; }
  void start(){ assert(scan); started=true; }
};
struct BLEServer {
  BLEService s;
  BLEAdvertising a;
  BLEServerCallbacks* cb = nullptr;
  void setCallbacks(BLEServerCallbacks *p){ cb=p; }
  void advertiseOnDisconnect(bool flag){ assert(flag); }
  BLEService *createService(std::string id){ assert(id=="6e400001-b5a3-f393-e0a9-e50e24dcca9e"); return &s; }
  BLEAdvertising *getAdvertising(){ return &a; }
} ble;
struct BLEDevice {
  static bool init(std::string name){ assert(name=="BaiRui-Seat"); return true; }
  static BLEServer *createServer(){ return &ble; }
};
