---
title: "Hacking a No-Name Rotary Touch Panel, Part 3: Wiring It Into Flutter"
date: "2026-12-19T10:00:00+03:30"
draft: false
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

<!--more-->

The rotary module is readable now: events arrive as broadcasts, and the round screen is just 115,200 bytes at `/dev/graphics/fb0`. Next problem: getting that into Flutter cleanly, without letting platform code leak into every screen.

Previously: [Part 2 — Decoding the Rotary Module](/blog/rotary-panel-2-decoding/).

## Where the bridge lives

We added one native class in the Android app module (`KnobChannel.java`) and one Dart service (`KnobService`). They talk over a single `MethodChannel` whose name ends in `/knob`.

Why a plain `MethodChannel`? The surface is small and the event rate is low: one message per detent or click, and a handful of state calls. Pigeon would add codegen for a contract that fits in two tables. A separate plugin package would make a panel-specific feature harder to ship alongside the app. `EventChannel` would also work for the native-to-Dart stream, but pushing `invokeMethod("rotary", args)` back over the same channel keeps the whole contract in one place.

| Direction | Messages |
|---|---|
| Dart → native | `getState`, `setLabel`, `setAccentColor`, `setBaseAccentColor`, `setRingPolicy`, `setVolumeOverride`, `showOverlay`, `adjustLocalVolume` |
| Native → Dart | `rotary` with `action` (`left`, `right`, `press`, `lpress`, `f4`..`f7`) plus `volume`, `maxVolume`, `muted` |

The native side (`KnobChannel`) owns all the weird hardware:

- It implements `MethodChannel.MethodCallHandler` and keeps a dedicated `HandlerThread` for hardware work. Broadcasts, drawing, LED timers and overlay timers all run on that one thread, so there are no locks and no interleaved frames.
- It registers a `BroadcastReceiver` at runtime for the eight knob actions, plus screen on/off and time/date/timezone changes. The idle knob screen shows a clock, so it has to redraw on `ACTION_TIME_TICK` even when nobody is touching anything.
- Before doing anything, it checks that the hardware actually exists: `/dev/graphics/fb0` and `/proc/vendor/lcd_ctrl` must be present, and the audio and power services must be reachable. If not, `supported = false`, no receiver or thread is started, and every method call is a harmless no-op. On a phone, the exact same app runs with the knob UI hidden.
- It owns the output: draws the 240×240 RGB565 frame (canvas mirrored horizontally), writes it to `fb0`, toggles the backlight via `lcd_ctrl`, runs the ring LED policy, takes a short wake lock when an event arrives with the screen off, and stores ring policy and accent color in native `SharedPreferences` so the knob renders correctly before Dart has even started.
- It pushes events to Dart with `channel.invokeMethod("rotary", args)` posted on the main looper.

The Dart side (`KnobService`) is a thin static facade:

```dart
static const _channel = MethodChannel('…/knob');
static final _events = StreamController<Map<String, dynamic>>.broadcast();

static Future<void> ensureInitialized() async {
  if (!_isAndroid || _initialized) return;
  _initialized = true;
  _channel.setMethodCallHandler(_handleNativeCall);
}
```

(The real channel name starts with the app's application id; trimmed here.) `_handleNativeCall` logs the event and adds it to the broadcast stream. Every outbound method goes through a small `_invoke` helper that returns early on non-Android, swallows `MissingPluginException`, and logs other failures. `getState()` parses the native map into a `KnobState`, or returns `KnobState.unsupported()` if anything goes wrong.

![Bridge architecture: KnobChannel on the Android side, MethodChannel in the middle, KnobService and KnobCoordinator on the Flutter side](/blog/rotary-panel-3-flutter/bridge-map.webp)

## Rotation, clicks and actions

The wiring above the service is Riverpod, and it's deliberately simple:

- `KnobSettings` is a `keepAlive` async notifier that loads `getState()` and exposes `supported`, `label`, `accentColor`, `baseAccentColor`, `ringPolicy`, `screenOn`, `volume`, `maxVolume`, `muted`. Changing the accent or ring policy updates local state immediately and calls native.
- `knobSupportedProvider` is just a boolean over that state. It decides whether the "Knob settings" card shows up in Building Settings.
- `knobCoordinatorProvider` creates a `KnobCoordinator`, subscribes to `KnobService.events`, and re-syncs the volume readout whenever the selected building, buildings list, last music output, or player state changes.

And here's what the knob actually does in the app:

- **Rotate.** If a music board is the active output for the selected building (the last chosen output if it still exists, otherwise whichever board is currently playing), rotation changes that board's volume: **±2 on a linear 0–59 scale per tick**, about 3.4%. We update local state first and send the command second, so a fast spin accumulates from the new value instead of waiting for the board's echo. Each tick shows a 3-second `MUSIC xx%` overlay on the round screen with the track title (or room name), and keeps the idle readout on the board's volume. If no music board is active, rotation falls back to device media volume, one step per tick through `adjustLocalVolume`, with a `VOLUME xx%` overlay.
- **Press.** Opens Scenes/Routines. In panel mode it opens the panel scenes route only if the panel policy allows scenes; otherwise it does nothing.
- **Long press.** Opens the settings area — Building Settings in the regular app, Panel Settings in panel mode.
- **F4–F7.** The native layer shows a `SCENE n` overlay and forwards `f4`..`f7`. The coordinator ignores them for now: decoded, not bound yet.

One thing we did **not** build: focus traversal. The knob doesn't move focus between cards or widgets. This app is touch-first, and the knob handles volume and shortcuts. That's a product choice rather than a hardware limit — the event stream is already there if a later screen wants D-pad-style focus navigation.

There's also a small piece of polish on the music player screen. While that page is open, the knob display takes the current track title (or room name) as its label and the cover artwork's accent color as its accent. Leaving the page restores the default label and the saved base accent. The restore runs on dispose, not on every track change, so skipping songs doesn't flash the knob back to its default look.

## Configuration and customization

Knob settings live behind a card in Building Settings, shown only when `knobSupported` is true. The screen has two real controls:

- **Display accent color.** Eight swatches: the default red (`#D94A55`), teal, blue, violet, amber, pink, green, and light gray. The accent is used for the idle label, the ring arc, the overlay title and the music page override.
- **Ring light.** Four modes: off, on while adjusting (`auto`), always on, and breathing pulse. The pulse is software: the native layer toggles the single LED GPIO every 800 ms. The hardware has no PWM or color control, so the UI doesn't pretend otherwise.
- Plus a short summary of the actions above (rotate, press, long press).

Both settings are persisted natively in `SharedPreferences` (`ring_policy`, `accent_color`). That means they survive app restarts and apply from the first frame of the knob screen, even before the Flutter engine has finished booting. Default is `auto` ring policy and `#D94A55` accent.

## Edge cases

A few things that came up while testing on the real panel:

- **Fast spins.** Each detent is a separate broadcast and events are handled on one worker thread, so nothing is dropped or reordered. There's no hardware acceleration to preserve; the optimistic local volume update is what makes rapid ticks feel linear while board echoes lag behind.
- **Hot restart and dispose.** `ensureInitialized()` is idempotent, and native `dispose()` unregisters the receiver (catching `IllegalArgumentException` when it was never registered on an unsupported device), clears the method-call handler, removes pending callbacks, quits the handler thread and releases any wake lock. A hot restart re-installs the Dart handler without leaking a second receiver.
- **Screen lifecycle.** `ACTION_SCREEN_OFF` cancels overlay and LED timers, turns off the LCD backlight and ring, and stops rendering. `ACTION_SCREEN_ON` turns them back on, applies the current ring policy and redraws. Time/date/timezone changes trigger a redraw only when the screen is on and no overlay is active.
- **Devices without the knob.** Non-Android platforms never initialize the channel; Android devices missing the nodes report `supported: false`; missing plugin exceptions are swallowed. The UI hides itself and all calls are no-ops.
- **The SELinux caveat from Part 2.** Writes to `fb0` and the proc nodes log `avc: denied` audit lines and succeed only because this build runs SELinux permissive. On an enforcing build, this bridge would need to live in a privileged/system app or ship a sepolicy rule. We're keeping an eye on OS updates.

In [Part 4](/blog/rotary-panel-4-customize/) we move from the app to the panel itself: boot branding, our own launcher and settings, and a floating back button.

Building a Flutter app that has to talk to odd hardware? [Tell me what you're working on](/hire/).
