---
title: "Hacking a No-Name Rotary Touch Panel, Part 4: Making It Ours"
date: "2026-12-19T10:00:00+03:30"
draft: false
series: ["Hacking a No-Name Rotary Touch Panel"]
series_order: 4
description: "Customizing an undocumented Android panel beyond the stock experience — boot branding, our own launcher and settings, a floating back button, and a way back."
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

<!--more-->

By this point the rotary module works in Flutter. The last step is making the panel feel like our device instead of a stock no-name appliance: clean boot art, our app as the launcher, our settings behind the pull-down button, and a way to navigate a screen that has no navigation bar. All of it reversible.

Previously: [Part 3 — Wiring It Into Flutter](/blog/rotary-panel-3-flutter/).

## What we wanted to change

The stock experience was built for the vendor's smart-home launcher, not ours. Five annoyances stood out:

1. **Boot art.** The panel boots with vendor logos and a 507-frame vendor boot animation. We wanted something that matches our app.
2. **Launcher.** The stock launcher owns the home screen and, as we learned in Part 2, the knob display too. We wanted our Flutter app to boot straight into HOME.
3. **Settings.** Swiping from the top opens a vendor control panel whose Settings button launches the vendor settings app. We wanted that button to open our own Panel Settings.
4. **Back navigation.** The panel has no navigation or status bar, and no hardware back button. System Settings screens had no way back.
5. **Rollback.** Every change needed a way home, including the scary boot-partition one.

![Customization map: boot logos and animation, launcher and settings shim, floating back button, and backups](/blog/rotary-panel-4-customize/customization-map.webp)

## Settings and system behavior

The first surprise was that the swipe-down panel is **not Android SystemUI**. It's a vendor app tied to the shared system uid and started from a `BOOT_COMPLETED` receiver. The volume overlay is another vendor app, and the stock launcher is a third. Disabling those three packages with `pm disable` is reversible and stops them stealing focus and intercepting swipes. One quirk: the pull-down app reappeared once after a reboot, so if the top swipe stops responding or behaves oddly, check `dumpsys package <package> | grep enabled=` and disable it again.

Next, **HOME**. Our `MainActivity` declares a second intent filter with `android.intent.action.MAIN` and `android.intent.category.HOME` / `DEFAULT`. Install the release APK and set it as the default home activity from adb:

{{% ltr %}}

```bash
adb shell cmd package set-home-activity <app-id>/.MainActivity
adb shell pm disable <stock-launcher-package>
```

{{% /ltr %}}

The app now boots as the panel's launcher. But the pull-down Settings button was still calling the vendor settings app through `getLaunchIntentForPackage(<vendor-settings-package>)`. There are two ways to redirect that: patch the pull-down app, or keep the package name and replace what it launches. Patching a system app is fragile; we went with a **tiny settings shim**.

The shim is an almost empty APK with the same package name as the vendor settings app. Its launcher activity starts our `MainActivity` with an `open_panel_settings=true` extra and immediately finishes. In our app, `MainActivity` hands that extra to Flutter through a `PanelSettingsChannel`, and the router opens the Panel Settings route once it's ready.

Installing it has one nasty detail. The vendor settings app is signed with the platform key and shares the system uid, so a differently-signed APK with the same package name cannot update it in place (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`). The sequence that worked:

1. Back up the vendor app directory to the host and to `/data/local/tmp/vendor-settings-backup`.
2. Remount `/oem` read-write, delete the vendor settings directory from `/oem/bundled_persist-app`, remount read-only, run `pm uninstall --user 0 <vendor-settings-package>`, clear its data dirs.
3. Reboot, then install the shim APK with `adb install -r` and launch our app.

The shim has no logic beyond forwarding the intent, which is exactly why it's easy to trust.

Our Panel Settings screen covers the things a wall panel actually needs, in English, Farsi and Arabic:

- **Display** — brightness slider and screen timeout picker. Both need `WRITE_SETTINGS`; the card can open the system permission screen, or you can pre-grant it from adb with `adb shell appops set <app-id> WRITE_SETTINGS allow`.
- **Sound** — media volume slider.
- **Network** — Wi-Fi on/off, connected SSID and IP, and a Wi-Fi networks screen that scans, connects with a password and marks saved/connected networks. Bluetooth on/off plus a tile that opens Android's Bluetooth settings for pairing.
- **Date & time** — shows the current date, time and timezone and opens Android's date/time screen. Changing time or timezone directly needs privileged permissions, so we didn't pretend we could.
- **Device info** — app version, model, Android version, IP, Wi-Fi MAC and a "Check for updates" row wired to the existing updater.

The native half of this lives in `PanelSettingsChannel.java`; the Flutter side is a matching channel service, a Wi-Fi screen and a set of system-setting cards.

Last piece: **a floating back button**. Since the panel has no nav bar, the app ships an `AccessibilityService` overlay — a draggable circular button on the right edge of the screen, drawn above every app, including Android Settings. Tap sends `GLOBAL_ACTION_BACK`; long press sends `GLOBAL_ACTION_HOME`. It's the same interaction the old stock launcher's back-button service used, rebuilt in our app. Enable it from adb with secure settings:

{{% ltr %}}

```bash
adb shell "settings put secure enabled_accessibility_services <app-id>/<service-class>; \
  settings put secure accessibility_enabled 1"
```

{{% /ltr %}}

A small script wraps enable, disable and status so we don't have to remember that string.

## Boot and recovery

Boot branding was the part most likely to brick the panel, so we treated it like surgery.

The device has an interesting split: the U-Boot logo and kernel logo live in the 16 MiB `resource` partition (a Rockchip RSCE image alongside the DTB), while the animated boot screen lives at `/oem/media/bootanimation.zip`. Both are replaceable, and neither is in the Android boot image.

Two hardware quirks shaped the design:

- The framebuffer is natively **720×1440 portrait**, while Android is mounted landscape and reports 1440×720 through `ro.sf.hwrotation=270`. Landscape artwork has to be rotated 90° counter-clockwise before writing the portrait BMP.
- The two logos have different formats. `logo.bmp` is a 720×1440, 24-bit bottom-up BMP. `logo_kernel.bmp` is 720×1440, 8-bit with a 136-color adaptive palette. Headers have to match the stock images.

The build script produces a matching pair and an animation that starts on the **exact same frame** as the logo. That matters: U-Boot shows the logo, the kernel shows the kernel logo, and then Android starts the boot animation. If the first animation frame matches the logo, the handoff from bootloader to animation has no visible jump. The animation itself is 1440×720 at 30 fps, 3.2 seconds (96 frames) with stored PNG frames and a static hold frame in `part1`:

1. hold the centered mark — identical to the boot logo
2. a subtle diagonal sheen sweeps across the mark while a soft red aura fades in
3. the mark lifts and shrinks into its final lockup position
4. the wordmark slides up and fades in
5. the glow breathes once and settles to a static lockup
6. the last frame is held by `part1` until Android draws the first app window

Before flashing anything we backed up the original 16 MiB `resource` partition (it compresses to about 104 KB with gzip) and the stock `bootanimation.zip`. Then:

- `boot/build.py` builds both BMPs, patches the original resource image **in place** — only the two logo slices change, the DTB and everything else stay byte-identical — and builds `bootanimation.zip`.
- The flash script pushes to `/data/local/tmp` and verifies SHA-256 on the device, remounts `/oem` read-write only for the copy, restores owner/mode and runs `restorecon`, then remounts read-only.
- For the resource partition it writes with block `dd` followed by `sync` — Android 8.1's toybox `dd` does not have `conv=fsync` — and verifies the partition readback SHA-256 against the local file.
- Everything is reversible with the backed-up originals: `flash_boot.sh restore`, `restore-logo`, or `restore-animation`.

After flashing, the panel rebooted cleanly and the new animation ran. The U-Boot logo itself is shown before adb exists, so it's hard to screenshot — the safest check is that the logo and the first animation frame match by construction; if you try this on your own panel, watch the orientation on the first reboot.

For recovery, keep the full raw partition dump off-device. If Android ever refuses to boot, you can restore from root ADB or use Rockchip MaskROM/Loader tools (`rkdeveloptool` / `upgrade_tool`) with the backed-up loader and partitions. And don't flash or wipe `oem`, `security`, `metadata`, `reserved`, or `frp` without that backup — they may contain device-unique keys and identifiers.

Reverting the launcher side is easy, too:

{{% ltr %}}

```bash
# restore the stock HOME and re-enable the stock apps
adb shell cmd package set-home-activity <stock-launcher>/<activity>
adb shell pm enable <stock-launcher> <volume-dialog> <pulldown-app>
adb shell input keyevent 3
# optionally remove our app
adb uninstall <app-id>
```

{{% /ltr %}}

## What's left

A few honest loose ends:

- **The ring LED is single-color.** On/off only, no RGB, no PWM. The "breathing" mode is software toggling a GPIO every 800 ms. That's a hardware limit, not a missing driver.
- **The knob's F4–F7 keys are decoded but not bound.** The native layer shows a `SCENE n` overlay and forwards the events; the app ignores them for now.
- **No knob focus navigation.** The knob handles volume and shortcuts; touch handles the rest.
- **Date/time changes and Bluetooth pairing still go through system screens**, because they need privileged permissions we didn't have in a normal app.
- **The pull-down app came back once after a reboot.** Re-disabling it fixed it, but it's worth re-checking after every OS update.
- **SELinux is permissive.** Both the knob's direct framebuffer writes and the panel settings' direct hardware access rely on that. If an update switches to enforcing, parts of this would need a privileged system app or sepolicy changes.
- **Relays and RS-485 are untouched.** The same panel exposes `/proc/vendor/relay_*` and an RS-485 UART (`/dev/ttyS2`, 9600 baud) left over from the vendor's HVAC platform. Controlling those directly would be a separate native channel with its own safety checks, hardware gating and backup plan — not something to mix into the knob display channel.

That's the series. We went from "what is this brick?" to a panel that boots with our logo, answers a No-Name rotary module in our Flutter app, and comes with a path back to stock.

The series: [Part 1](/blog/rotary-panel-1-recon/) · [Part 2](/blog/rotary-panel-2-decoding/) · [Part 3](/blog/rotary-panel-3-flutter/) · [Part 4](/blog/rotary-panel-4-customize/).

Building a custom Android wall panel or a Flutter app that talks to odd hardware? [Tell me what you're working on](/hire/).
