---
title: "Hacking a No-Name Rotary Touch Panel, Part 1: What Is This Thing?"
date: "2026-12-17T10:00:00+03:30"
draft: true
series: ["Hacking a No-Name Rotary Touch Panel"]
series_order: 1
description: "A no-name Android panel with a rotary knob and no documentation. First step: figure out what it is, how to get into it, and how the rotary module reaches Android."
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

<!--
DRAFT SCAFFOLD — 2026-12-17
Status: waiting on device/repo notes from the other machine. Do not publish until every TODO is filled and verified.
Redaction check: strip vendor package names, board photos with silkscreen, firmware dumps, private protocol details, logs, and employer/client identifiers unless explicitly cleared.
-->

<!--more-->

It started with a no-name Android touch panel and a rotary module — no manual, no model page, no obvious place to start. Before touching Flutter, the first job was figuring out what the thing actually is, how to get into it, and how the rotary knob reaches Android.

<!-- TODO(part 1): rewrite this intro once the exact device story is confirmed. Keep it plain and first-person. -->

## What arrived

<!-- TODO(part 1): physical description — screen size, orientation, rotary knob/encoder, buttons, what's in the box. Add photos if available (and safe to publish). -->

## First contact

<!-- TODO(part 1): how we got access — ADB, root/shell, firmware dump, UART, vendor APK pull, whatever actually applied. Include exact commands where useful. -->

## Finding the rotary module

<!-- TODO(part 1): what Android reported (SoC/board, Android version, build fingerprint, model), interesting packages/services/dev nodes/input devices, and the path that led to the rotary module. Anonymise identifiers as needed. -->

## What we still didn't know

<!-- TODO(part 1): open questions at the end of this stage and the plan for decoding the module in Part 2. -->

Next up: [Part 2 — Decoding the Rotary Module](/blog/rotary-panel-2-decoding/).
