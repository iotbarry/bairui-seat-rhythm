#include "../esp32/SeatRhythm/SeatRhythm.ino"
#include <iostream>
#include <fstream>

void step(unsigned ms){ for(unsigned i=0;i<ms;i+=2) loop(); }
int main(int argc,char**){
  pin6=argc==1;
  pin5=LOW; // powered up while already seated
  elapsed=UINT32_MAX-310;
  setup();
  if(!pin6){
    assert(!ble.cb && !ble.a.started);
    step(1002);
    assert(Serial.lines.size()==50 && Serial0.lines==Serial.lines);
    std::cout << "PASS hardware privacy option, USB & UART only\n";
    return 0;
  }
  assert(ble.a.started && ble.s.started && ble.cb);
  auto &packets=ble.s.out.lines;
  step(22);
  assert(packets.empty() && Serial.lines.size()==1 && Serial.lines.back()=="BR1,0,1,1271\n");
  ble.cb->onConnect(&ble);
  pin5=HIGH; step(6); pin5=LOW; step(14); // 6ms switch chatter
  assert(packets.size()==1 && packets[0]=="BR1,1,1,1271\n");
  pin5=HIGH; adc=0; step(20);
  assert(packets.back()=="BR1,2,0,0\n");
  sequence=0xFFFF; pin5=LOW; adc=4095; step(20);
  assert(packets.back()=="BR1,65535,1,4095\n");
  adc=1300; step(20);
  assert(packets.back()=="BR1,0,1,1300\n");
  step(1000);
  assert(packets.size()==54 && Serial0.lines==Serial.lines);
  assert(std::equal(packets.begin(),packets.end(),Serial.lines.begin()+1));
  Serial.on=false; step(2000); Serial.on=true;
  assert(packets.size()==154 && Serial.lines.size()==55 && Serial0.lines.size()==155);
  Serial.room=3; Serial0.room=2; step(1000);
  assert(packets.size()==204 && Serial.lines.size()==55 && Serial0.lines.size()==155);
  Serial.room=64; Serial0.room=64; ble.cb->onDisconnect(&ble); step(1000);
  assert(Serial0.lines.size()==205 && packets.size()==204);
  ble.cb->onConnect(&ble); step(1000);
  assert(packets.size()==254 && packets.back()==Serial.lines.back());
  elapsed+=204; step(2); assert(packets.size()==255); // no stale catch-up
  const uint16_t data[]={0,4095,100,100,101,99,99,101};
  assert(seat::pressure(data)==100);
  char line[seat::kLineCapacity];
  assert(seat::format(line,12,true,4096)==0);
  for(unsigned i=0;i<65536;i++){
    int n=seat::format(line, i, i&1, i%4096);
    auto expected="BR1,"+std::to_string(i)+","+std::to_string(i&1)+","+std::to_string(i%4096)+"\n";
    assert(n>0 && n<=20 && size_t(n)==expected.size() && line==expected);
  }
  std::cout<<"PASS C++ sketch with mock transports, open/close, blocked links, 50 Hz, timer and sequence wrap, debounce, trimmed ADC and 65536 packet values\n";
}
