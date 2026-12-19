---
title: "Hacking a No-Name Rotary Touch Panel, Part 2: Decoding the Rotary Module"
date: "2026-12-19T10:00:00+03:30"
draft: false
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

<!--more-->

Part 1 left us with a weird fact: the knob is a keyboard. Not a scroll wheel, not an analog dial — eight F-keys on `/dev/input/event0`. This part is about turning that into something an app can use: what Android actually does with those keys, how we found the full mapping, which approaches were dead ends, and the read path that finally worked.

Previously: [Part 1 — What Is This Thing?](/blog/rotary-panel-1-recon/).

## What Android sees

The rotary input device is `/dev/input/event0`, name `knod-aispeech`. Its capability map is tiny: keys only, specifically `KEY_FN_F1` through `KEY_FN_F8`. No relative axes, no absolute axes, no scroll wheel. `getevent -pl` says it plainly.

Android's key layout turns those into `KEYCODE_F1..F8`, numeric 131 through 138. And that's where the vendor's framework patch kicks in: the key handler in the phone window manager policy catches keycodes 131–138 and broadcasts a named action when the key goes down with `repeatCount == 0`.

| Key | Keycode | Broadcast | What it means |
|---|---|---|---|
| F1 | 131 | `rotaryknob.event.left` | turn left |
| F2 | 132 | `rotaryknob.event.right` | turn right |
| F3 | 133 | `rotaryknob.event.press` | press |
| F4–F7 | 134–137 | `scene.event.f4press` … `scene.event.f7press` | four scene keys |
| F8 | 138 | `rotaryknob.event.lpress` | long press |

Because it checks `down` and `repeatCount == 0`, each press or detent produces exactly one broadcast. Holding a key does not auto-repeat. The broadcasts come from the system process, and they're implicit and non-protected — any app that registers a receiver while running can hear them on this build. No signature permission needed.

![Signal path: encoder event on knod-aispeech, framework key handler, broadcasts, and the separate framebuffer output path](/blog/rotary-panel-2-decoding/signal-path.webp)

The round display is the other half. It is not a normal Android view: it's `fb0`, a 240×240 RGB565 framebuffer. The kernel exposes it directly, and writing 115,200 bytes to `/dev/graphics/fb0` replaces the whole frame. Backlight and ring are plain text nodes: `on` or `off` to `/proc/vendor/lcd_ctrl` and `/proc/vendor/led_ctrl`. That's the entire hardware interface — no SDK, no Binder service, no HIDL.

## Tracing rotation and clicks

The input side took about three commands to pin down:

{{% ltr %}}

```bash
adb shell getevent -pl                       # names + capabilities
adb shell getevent -lt /dev/input/event0     # watch the knob keys live
adb shell logcat | grep -E 'keyCode=13[1-8]|start broadcast for'
```

{{% /ltr %}}

Turning the knob printed `KEY_FN_F1` / `KEY_FN_F2` key-down and key-up pairs on `event0`. Trimming the logcat filter to the window manager policy lines showed the rest: `keyCode=132 down=true repeatCount=0`, followed almost immediately by `start broadcast for rotaryknob.event.right`. That gave us the direction for F2 in one turn.

For the complete map, we went to the source. Pulled `/system/framework/services.jar` and its odex/vdex, ran `strings` over the vdex, and found the `rotaryknob.event.*` and `scene.event.*` strings inside. Decompiling `services.jar` with jadx landed on a neat little if-chain in the phone window manager: keycode 131 maps to left, 132 to right, 133 to press, 134–137 to the four scene actions, and 138 to long press. Every branch is guarded the same way (`repeatCount == 0 && down`). Mystery solved.

Next, the display and the vendor side. We pulled the APKs from `/oem/bundled_persist-app` and decompiled them with jadx. Two findings:

- the package literally named `rotaryknob` was a 1.4 MB stub whose launcher activity calls `setContentView()` and immediately `finish()` — a decoy, basically
- the stock launcher has a service that registers for those same knob broadcasts, and a vendor display helper shows exactly how the round screen is driven

That display helper was the blueprint we needed. It builds a 240×240 `Bitmap.Config.RGB_565` bitmap, draws to a `Canvas`, flips it horizontally with `Matrix.postScale(-1, 1)`, copies the pixels to a byte buffer and writes them to `/dev/graphics/fb0`. Its `openLcd(Boolean)` and `openLed(Boolean)` helpers write `on`/`off` to the two `/proc/vendor` nodes. No magic anywhere — just one framebuffer and two GPIOs behind text files.

The best part about decoding the input path is that you can test it without touching the hardware:

{{% ltr %}}

```bash
# one "right" tick: KEY_FN_F2 = 467 on event0
adb shell 'sendevent /dev/input/event0 1 467 1; sendevent /dev/input/event0 1 467 0'

# inject a broadcast straight into our app's receiver
adb shell am broadcast -a rotaryknob.event.press
```

{{% /ltr %}}

`sendevent` runs the whole path — kernel input driver, Android input reader, framework policy, broadcast — and it even wakes the screen the way a real turn does. `am broadcast` skips all of that and tests only our receiver.

## Dead ends

Not everything worked, and a few of these cost more time than the parts that did.

**The package named `rotaryknob`.** A 1.4 MB APK called "RotaryKnob" with a launcher icon and everything — and its whole implementation is two lines: set a layout, finish. We spent time pulling it apart expecting the protocol to be inside. Lesson: package names lie; decompile before you build theories on top of them.

**Treating it as a scroll device.** There is no `AXIS_SCROLL`, no relative axis, no touch event, no absolute position. If you're coming from rotary encoders on normal Android devices, the usual `MotionEvent` route simply doesn't exist here. Relying on normal key delivery is also fragile: the framework handles keycodes 131–138 in its own policy and rebroadcasts them as system broadcasts. The stock apps listen to the broadcasts, so that's what we did too.

**Guessing the framebuffer.** Our first buffers were wrong in the most literal way: the round display showed a mirror image. We had the right node (`fb0`, not `fb1`), but we didn't know about the horizontal flip until the vendor helper made it obvious (`postScale(-1, 1)`). The format is RGB565 (2 bytes per pixel, stride 480), one full frame is 115,200 bytes, and you write from the start of the node — no ioctl setup, no panning, nothing. Knowing that up front saves an afternoon of "why is the clock backwards".

**Hoping the ring LED was RGB or had PWM.** It isn't. The device tree shows a single GPIO (`gpio-13`, `led_ctrl_en`) behind `/proc/vendor/led_ctrl`. On or off, that's it. No color, no brightness. Any breathing effect can only be software toggling the GPIO on a timer.

**The root trap.** `adb shell` is root on this panel, which makes exploration easy, but the app doesn't need root at runtime: `fb0` is world-writable, the two proc nodes are world-writable, and SELinux is permissive. Every write from the app logs an `avc: denied` audit line and then succeeds anyway because `permissive=1`. That's convenient and also a caveat: on an enforcing build, or a future OTA that flips the policy, an ordinary app could not touch these nodes without becoming a system/privileged app or adding a sepolicy rule. We'll come back to this.

## The working read path

The read path that stuck is almost boring, which is what you want:

1. Register a `BroadcastReceiver` at runtime for the eight actions. Android 8.1 restricts implicit broadcasts declared in the manifest, so register dynamically from the app process. Since our app ends up being the panel's HOME launcher and stays alive, a receiver in the native hardware layer is always there.
2. Handle each action on a single worker thread: `left`/`right` are discrete ticks, `press` and `lpress` are the click and hold, and `f4`..`f7` are forwarded as four scene keys (decoded and displayed by the native layer, not bound to app actions yet).
3. Draw the knob screen as a 240×240 RGB565 frame, mirrored horizontally, written to `/dev/graphics/fb0`; drive the backlight with `/proc/vendor/lcd_ctrl` and the ring with `/proc/vendor/led_ctrl`.

A few quirks worth writing down before we wire Flutter to it:

- **One detent = one broadcast.** No key repeat, no acceleration, no analog value. Direction and click are all the hardware gives you; whatever "fast spin" behaviour you want happens in the app.
- **The key wakes the device first.** With the screen off, turning the knob wakes Android at the policy level (`PowerManagerService: Waking up from sleep (uid=1000 reason=android.policy:KEY)`), then the broadcast goes out. Our layer also takes a short wake lock when an event arrives, because we don't want to depend on that ordering staying the same across builds.
- **Screen off means screen off.** The round display has its own backlight and acknowledges `ACTION_SCREEN_OFF` / `ACTION_SCREEN_ON`; when the panel is asleep, both the LCD node and the LED node get `off`, and the next interaction turns them back on.
- **The stock launcher listens to the same broadcasts.** On the stock system its service owns the knob display. The moment we replace the launcher, our app can own those events and the screen instead — which is exactly where Part 4 goes.

In [Part 3](/blog/rotary-panel-3-flutter/) we take this read path and wire it into a Flutter app.

Building something that talks to strange hardware? [Tell me what you're working on](/hire/).
