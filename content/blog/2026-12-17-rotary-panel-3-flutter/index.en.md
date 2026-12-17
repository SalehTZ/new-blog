---
title: "Hacking a No-Name Rotary Touch Panel, Part 3: Wiring It Into Flutter"
date: "2026-12-17T10:00:00+03:30"
draft: true
series: ["Hacking a No-Name Rotary Touch Panel"]
series_order: 3
description: "How the rotary module talks to a Flutter app — the native bridge, handling rotation and clicks, and making the app respond the way it should."
tags:
  - "reverse engineering"
  - "android"
  - "rotary encoder"
  - "flutter"
  - "platform channels"
  - "side project"
categories:
  - "Android"
  - "Flutter"
  - "Reverse Engineering"
slug: "rotary-panel-3-flutter"
---

<!--
DRAFT SCAFFOLD — 2026-12-17
Status: waiting on device/repo notes from the other machine. Do not publish until every TODO is filled and verified.
Redaction check: strip vendor package names, board photos with silkscreen, firmware dumps, private protocol details, logs, and employer/client identifiers unless explicitly cleared.
-->

<!--more-->

The rotary module is readable now. Next problem: getting those events into Flutter cleanly — rotation, clicks, and configuration — without the app fighting the platform.

<!-- TODO(part 3): rewrite intro once the implementation is confirmed. -->

## Where the bridge lives

<!-- TODO(part 3): actual bridge — platform channel/MethodChannel/EventChannel/Pigeon/custom plugin/accessibility service/etc. Include the minimal contract and why we chose it. -->

## Rotation, clicks and focus

<!-- TODO(part 3): how the app consumes events — Stream/Provider/Riverpod/whatever, how rotation moves focus or adjusts values, what click/long press/back do. Avoid inventing behaviour we didn't implement. -->

## Configuration and customization

<!-- TODO(part 3): the config/customization side — what the user can change (direction, sensitivity, steps, click action, whatever exists) and where it lives. -->

## Edge cases

<!-- TODO(part 3): fast spins dropped/batched, hot restart/dispose, lifecycle/sleep, focus edge cases. -->

## Next

[Part 4](/blog/rotary-panel-4-customize/) moves from the app to the panel itself.
