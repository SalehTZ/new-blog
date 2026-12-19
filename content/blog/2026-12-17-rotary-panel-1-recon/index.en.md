---
title: "Hacking a No-Name Rotary Touch Panel, Part 1: What Is This Thing?"
date: "2026-12-19T10:00:00+03:30"
draft: false
series: ["Hacking a No-Name Rotary Touch Panel"]
series_order: 1
description: "A no-name Android wall panel with a rotary module and no documentation. First step: figure out what it is, how to get into it, and how the knob reaches Android."
tags:
  - "reverse engineering"
  - "android"
  - "rotary encoder"
  - "embedded android"
  - "hardware"
  - "side project"
categories:
  - "Android"
  - "Reverse Engineering"
slug: "rotary-panel-1-recon"
---

<!--more-->

It started with a no-name Android touch panel and a rotary module bolted to its side: a knob you can turn and press, a small round screen behind it, and a single-color light ring. No manual, no model page, no forum thread with the same brick. Just a device with a USB port and a lot of questions.

Before Flutter got anywhere near this thing, we needed three boring answers: what is it, how do we get into it, and how does the knob actually reach Android? This part is the recon.

## What arrived

Physically it's a wall panel: a 720×1440 portrait screen mounted in landscape, so Android sees a 1440×720 display at 240 dpi (`ro.sf.hwrotation=270` handles the rotation). Next to it sits the rotary module: a knob with press and long-press, a **240×240 GC9A01 round display**, and one ring LED.

A few `getprop` calls and a `dmesg` dump later, the inside looked like this:

| | |
|---|---|
| Board | Rockchip PX30 (`RK3326`), quad Cortex-A35, arm64 |
| Memory | 2 GB RAM, 8 GB eMMC |
| OS | Android 8.1.0, `userdebug`, `test-keys`, kernel 4.4.138+ |
| Display | 720×1440 native, landscape 1440×720 @ 240 dpi |
| Touch | Goodix GT9xx on i2c |
| Access | `adb shell` is `uid=0`; SELinux is permissive |

No brand name in the build fingerprint — it's the generic `px30_evb` target. That explains the "no-name" part. The root shell explains why this project was possible at all.

![Hardware map of the panel: main display, touch, framebuffers, rotary display, rotary input, control nodes and storage](/blog/rotary-panel-1-recon/device-map.webp)

## First contact

Plug in USB, `adb devices`, then `adb shell id`. It printed `uid=0`. On a userdebug build with SELinux set to permissive, root ADB is a skeleton key.

First rule on a device like this: **back it up before you touch it.** We streamed all 17 eMMC partitions off the panel with root `dd` through `adb exec-out` into `zstd`, and checked sizes afterwards. Two details worth knowing if you do the same:

- don't stream binary partitions through `adb shell` — the PTY can mangle line endings and corrupt the image; use `adb exec-out` or pull a file from `/data/local/tmp`
- capture the boring metadata too: `getprop`, `dmesg`, mounts, package list, the live device tree from `/sys/firmware/fdt`, kernel cmdline and config

{{% ltr %}}

```bash
adb shell id                                    # uid=0
adb shell getprop ro.build.fingerprint
adb exec-out 'dd if=/dev/block/by-name/resource' | zstd -3 -o resource.img.zst
adb shell 'cat /sys/firmware/fdt' > device_tree.dtb
dtc -I dtb -O dts device_tree.dtb -o device_tree.dts
```

{{% /ltr %}}

The backup lives off the device and stays private. If you brick a panel that came with no firmware download, that dump is the only way home.

## Finding the rotary module

Android exposes two handy maps of its own hardware: input devices and framebuffers. Both had interesting things to say.

`getevent -pl` listed six input devices. Most were ordinary (touch, power key, ADC keys, IR receiver). Two were not:

- `/dev/input/event0`, named **`knod-aispeech`** — yes, with that spelling. It advertises exactly eight keys: `KEY_FN_F1` through `KEY_FN_F8`.
- `/dev/input/event1`, named `gpio_ring`, with a single key.

Then the framebuffers. `/sys/class/graphics/fb0` is not the main screen — it's `fb_gc9a01`, `240×240`, stride `480`, `16` bits per pixel. That's 115,200 bytes per frame, exactly the size of the round knob display. The main display is `fb1` at `720×1440`, 32 bpp.

The device tree filled in the rest: a `gc9a01@00` panel on SPI, `rotate = 180`, `fps = 20`, plus platform devices named `knod_aispeech` and `gpio_ring`. Under `/proc/vendor/` there were world-writable control nodes, including `lcd_ctrl` (knob backlight) and `led_ctrl` (the ring). The panel also exposes relays and an RS-485 UART there; we left those alone for now.

Finally, `/oem/bundled_persist-app` was full of vendor APKs — launcher, settings, volume dialog, and one literally named `rotaryknob`. We pulled the APKs to the host to decompile. The twist: the `rotaryknob` package turned out to be a stub that calls `setContentView()` and immediately `finish()`. The real knob logic was somewhere else. (We'll get to that in Part 2.)

The useful realization at this point: **the knob is a keyboard.** It doesn't show up as a scroll wheel or an analog axis. It shows up as eight F-keys. That single fact reframed the whole problem.

## What we still didn't know

At the end of the recon we had a complete backup, a hardware map, and root access, but three open questions:

1. How do `F1..F8` become something a normal Android app can subscribe to? Do we have to read the input node ourselves, with root, forever?
2. Which key is left, right, press and long press, and what are `F4..F7` doing?
3. How do we draw on `fb0` without knowing the pixel format or the mirroring, and how do we turn the knob backlight and ring on and off?

Part 2 answers those. Spoiler: the framework does more work than you'd expect.

Next up: [Part 2 — Decoding the Rotary Module](/blog/rotary-panel-2-decoding/).

Working with an odd Android panel of your own? [Tell me what you're building](/hire/).
