---
title: "Flipper ESP: a Flipper-Zero-Class Handheld on One ESP32-S3"
date: "2026-12-14T10:00:00+03:30"
draft: false
description: "A curiosity project: a pocket multitool for Sub-GHz, NFC, IR, and WiFi/BLE research, built around a single ESP32-S3 — with a Flutter app as the screen. Here is the surface of it: the board, the parts, what already works, and what is still growing."
tags:
  - "flipper esp"
  - "esp32-s3"
  - "esp-idf"
  - "flutter"
  - "hardware"
  - "sub-ghz"
  - "nfc"
  - "wids"
  - "side project"
categories:
  - "Flutter"
  - "ESP32"
  - "Curiosity Projects"
slug: "flipper-esp"
aliases:
  - /flipper_esp/
---

<!--more-->

Some projects start with a plan. This one started with a question: how much of a Flipper Zero can you rebuild around a single ESP32-S3, the cheapest board on your desk?

This is a surface-level introduction to that curiosity project — not a deep dive. The point is to show the board, the shape of the thing, and where it is going.

## The board

The heart of it is an **ESP32-S3-WROOM-1 DevKitC-1**:

| | |
|---|---|
| MCU | ESP32-S3, dual-core at 240 MHz |
| Memory | 16 MB flash, **8 MB octal PSRAM** |
| Radios | WiFi + BLE 5 on-board |
| USB | **Two USB-C ports** — CH9102 (flashing + serial) and native USB (HID) |

![The actual board on the desk — ESP32-S3 DevKitC-1 with both USB-C ports and the red power LED on](/blog/flipper-esp/board-photo.webp)

*The real thing: both USB-C ports, the CH9102 and the native USB, and an LED that only means "power".*

Two details made this board the pick. First, the PSRAM: packet captures, SPI flash dumps, and screen buffers all want memory, and 8 MB of it costs almost nothing. Second, the dual USB-C: one port is a normal serial console, and the other is a **native USB port** that can enumerate as a HID keyboard — which is how BadUSB payloads run, no extra hardware.

## The shape of the device

Stage 1 keeps every radio on headers — no RF layout, no QFN soldering, just modules on a carrier board you can actually debug. The parts list is the familiar Flipper menu:

- **CC1101** modules for Sub-GHz: 433 MHz and 868 MHz (Region 1, which is what matters in Iran)
- **PN532** for 13.56 MHz NFC — read, dump, basic emulation
- **2.0" ST7789** display, 240×320 — the same resolution the app mirrors
- **IR** receiver + emitters, passive **microSD**, a piezo, and an 18650 UPS for field use

The rev 2 spec locked two boring-but-critical decisions: a dedicated **fixed 3.3 V buck** for peripherals (the dev board's LDO browns out under WiFi load), and split SPI buses so the display and the SD card stop fighting.

![Stage 1 board preview — module carrier layout](/blog/flipper-esp/stage1-preview.webp)

## The Flutter part

The handheld is one half of the project. The other half is **Flipper Control**, a Flutter app that turns a phone into the device's screen and console. The UI got a full pass recently, and it now reads like an instrument panel rather than a demo — five tabs across the bottom: **Console · RF / Bus · Screen · Files · Payload**.

- **Console** — live telemetry (firmware, storage, free heap, USB HID, uptime, IP), quick actions (open RF & Bus, run a payload, flash OTA) and an event log
- **RF / Bus** — the research bench: a WIDS intrusion monitor (deauth, EAPOL, probes, rogue APs), an 802.11 sniffer with channel hopping and pcap output, BLE radar, and Pocket Bus Pirate tools — I2C scan, SPI flash JEDEC probe, serial console
- **Screen** — the device's 320×240 display mirrored live to the phone, with a simulated mode that works with no board at all
- **Files** — the Flipper-style folders, upload and download, previews for `.sub` / `.ir` / `.nfc` / `.rfid`
- **Payload** — a DuckyScript editor with quick templates and a run button over the board's native USB HID

<div style="display:flex; flex-wrap:wrap; gap:14px; margin: 8px 0 4px;">
  <div style="flex:1 1 220px; max-width:300px;">
    <img src="/blog/flipper-esp/console.webp" alt="Flipper Control Console tab — firmware telemetry, quick operations and event log" style="width:100%; border-radius:14px;" />
    <p style="font-size:0.85em; opacity:0.65; margin-top:8px;">Console — telemetry, quick operations, event log</p>
  </div>
  <div style="flex:1 1 220px; max-width:300px;">
    <img src="/blog/flipper-esp/rf-wids.webp" alt="Flipper Control RF / Bus tab — WIDS intrusion monitor and 802.11 packet sniffer" style="width:100%; border-radius:14px;" />
    <p style="font-size:0.85em; opacity:0.65; margin-top:8px;">RF / Bus — WIDS and the packet sniffer</p>
  </div>
  <div style="flex:1 1 220px; max-width:300px;">
    <img src="/blog/flipper-esp/screen.webp" alt="Flipper Control Screen tab — live 320x240 device display mirror in simulated mode" style="width:100%; border-radius:14px;" />
    <p style="font-size:0.85em; opacity:0.65; margin-top:8px;">Screen — the device display, mirrored</p>
  </div>
</div>

These shots come from the app talking to the mock server — real UI, board off the desk.

One thing I like about this setup: because the app is Flutter, it runs on **Linux desktop** too. Pair it with a mock server on `localhost` and you can build the entire UI without touching the hardware — which is how most of the screens were built.

## What already works

The firmware is at **v0.2**, and the verified list is short but real:

- WiFi scan, a passive **WIDS** that flags deauth bursts and probed SSIDs, and pcap capture
- **BLE radar** that tags known devices (AirTag, Tile, SmartTag…)
- I2C scan/dump, SPI flash ID and dumps straight to storage, a UART tap
- **Pocket Bus Pirate** tools over the serial CLI
- REST API + web UI at `192.168.4.1`, UDP discovery, BLE control
- **BadUSB** over the native USB port

None of that is a stretch for an ESP32-S3. That is exactly what makes the project fun — the ceiling is higher than it looks.

## Still growing

This is a side project, so no dates and no promises. What is next:

1. Order the Tier 1 parts for rev 2 and prove the whole stack on a breadboard under WiFi load
2. Add the on-device UI and the real radio drivers to the firmware
3. Finish the rev 2 schematic and lay out the carrier PCB
4. Keep growing the Bus Pirate tools and the app

It is the kind of project that teaches more than it ships. A few more curiosity projects are waiting in the drawer — this series is where they come out.

*Everything here is for experimenting with devices I own — nothing else.*
