---
title: "Hacking a No-Name Rotary Touch Panel, Part 2: Decoding the Rotary Module"
date: "2026-12-17T10:00:00+03:30"
draft: true
series: ["Hacking a No-Name Rotary Touch Panel"]
series_order: 2
description: "How rotation and clicks actually reach Android on an undocumented panel — the dead ends, the test commands, and the read path that finally worked."
tags:
  - "reverse engineering"
  - "android"
  - "rotary encoder"
  - "input devices"
  - "hardware"
  - "side project"
categories:
  - "Android"
  - "Reverse Engineering"
slug: "rotary-panel-2-decoding"
---

<!--
DRAFT SCAFFOLD — 2026-12-17
Status: waiting on device/repo notes from the other machine. Do not publish until every TODO is filled and verified.
Redaction check: strip vendor package names, board photos with silkscreen, firmware dumps, private protocol details, logs, and employer/client identifiers unless explicitly cleared.
-->

<!--more-->

Part 1 was about figuring out what the panel is. This part is about the rotary module itself: how rotation and clicks actually reach Android, what needed reversing, and which approaches turned out to be dead ends.

<!-- TODO(part 2): rewrite intro once notes are available. -->

## What Android sees

<!-- TODO(part 2): how the rotary module is exposed — input_event node, MotionEvent/AXIS_SCROLL, key events, vendor service/daemon, serial, or something else. Only state what we verified. -->

## Tracing rotation and clicks

<!-- TODO(part 2): the investigation — tools/commands used to watch events, dump services, inspect vendor pieces, sniff traffic. Include a compact table or event-log excerpt if safe. -->

## Dead ends

<!-- TODO(part 2): what didn't work and why. This is usually the most useful section for readers. -->

## The working read path

<!-- TODO(part 2): the path that finally worked, what data it gives us (direction, ticks/clicks, long press?), and any quirks (inverted direction, acceleration, repeat, sleep). -->

## Next

In [Part 3](/blog/rotary-panel-3-flutter/) we take this read path and wire it into a Flutter app.
