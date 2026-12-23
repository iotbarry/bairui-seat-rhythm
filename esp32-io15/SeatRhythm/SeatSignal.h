#pragma once
#include <stdint.h>
#include <stdio.h>

namespace seat {
constexpr uint32_t kFrameMs = 20;
constexpr uint32_t kDebounceMs = 16;
constexpr size_t kLineCapacity = 21;
static_assert(sizeof("BR1,65535,1,4095\n") <= kLineCapacity, "BLE payload too long");

struct Contact {
  bool active = false;
  bool candidate = false;
  uint32_t changed = 0;

  void begin(bool raw, uint32_t now) {
    active = candidate = raw;  // Already seated at boot is not a fresh press.
    changed = now;
  }
  void sample(bool raw, uint32_t now) {
    if (candidate != raw) {
      candidate = raw;
      changed = now;
    }
    if (uint32_t(now - changed) >= kDebounceMs) active = candidate;
  }
};

struct Clock {
  uint32_t prev = 0;
  bool due(uint32_t now) {
    uint32_t d = now - prev;
    if (d < kFrameMs) return false;
    // Drop late slots instead of emitting multiple stale samples.
    prev += d - d % kFrameMs;
    return true;
  }
};

// Discard the two extreme conversions before averaging the remaining six.
inline uint16_t pressure(const uint16_t (&x)[8]) {
  uint16_t lo = x[0], hi = x[0];
  uint32_t sum = 0;
  for (auto v : x) {
    sum += v;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return uint16_t((sum - lo - hi + 3) / 6);
}

inline int format(char (&out)[kLineCapacity], uint16_t seq, bool down, uint16_t adc) {
  if (adc > 4095) return 0;
  int n = snprintf(out, sizeof(out), "BR1,%u,%u,%u\n", unsigned(seq), unsigned(down), unsigned(adc));
  return n > 0 && n < int(sizeof(out)) ? n : 0;
}
}  // namespace seat
