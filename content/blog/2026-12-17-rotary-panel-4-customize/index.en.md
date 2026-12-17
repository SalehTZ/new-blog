---
title: "Hacking a No-Name Rotary Touch Panel, Part 4: Making It Ours"
date: "2026-12-17T10:00:00+03:30"
draft: true
series: ["Hacking a No-Name Rotary Touch Panel"]
series_order: 4
description: "Customizing an undocumented Android panel beyond the stock experience — settings, boot behavior, and the rough edges that had to go."
tags:
  - "reverse engineering"
  - "android"
  - "rotary encoder"
  - "flutter"
  - "customization"
  - "side project"
categories:
  - "Android"
  - "Reverse Engineering"
slug: "rotary-panel-4-customize"
---

<!--
DRAFT SCAFFOLD — 2026-12-17
Status: waiting on device/repo notes from the other machine. Do not publish until every TODO is filled and verified.
Redaction check: strip vendor package names, board photos with silkscreen, firmware dumps, private protocol details, logs, and employer/client identifiers unless explicitly cleared.
-->

<!--more-->

By this point the rotary module works in Flutter. The last step is making the panel feel like our device instead of a stock no-name tablet — changing what we can, replacing what we can't, and keeping a way back if something breaks.

<!-- TODO(part 4): rewrite intro once the customization scope is confirmed (boot branding, settings shim, panel settings, back button, kiosk, or whatever actually belongs to this project). -->

## What we wanted to change

<!-- TODO(part 4): list of stock annoyances and targets. -->

## Settings and system behavior

<!-- TODO(part 4): what was configured/replaced — vendor settings, home/launcher, permissions, display/brightness/timeout, Wi-Fi/Bluetooth, accessibility/back button. Include generic/clean-room details where private. -->

## Boot and recovery

<!-- TODO(part 4): boot logo/animation, autostart, backups and rollback steps. Mention what was backed up before flashing anything. -->

## What's left

<!-- TODO(part 4): remaining rough edges and what a next iteration would do. -->

---

Building a custom Android wall panel or a Flutter app that talks to odd hardware? [Tell me what you're working on](/hire/).
