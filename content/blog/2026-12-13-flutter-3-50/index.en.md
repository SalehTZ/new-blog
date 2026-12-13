---
title: "What's New in Flutter 3.50 and Dart 3.14 — and the Migration That Actually Worked"
date: "2026-12-13T10:00:00+03:30"
draft: false
description: "Flutter 3.50 deprecates material.dart, Dart 3.14 adds dart migrate, and CocoaPods is freezing this month. I ran the migration on a real old-style app — here is the exact sequence that worked, and the one that did nothing."
tags:
  - "flutter"
  - "flutter update"
  - "flutter 3.50"
  - "dart 3.14"
  - "material_ui"
categories:
  - "Flutter"
  - "Release Notes"
slug: "flutter-3-50-0"
aliases:
  - /flutter_3_50_0/
---

<!--more-->

Flutter 3.50 and Dart 3.14 shipped on November 11, 2026 (3.50.2 followed on December 4), and this is the first release where the future shape of Flutter is easy to see: the design libraries are leaving the framework, native calls no longer need platform channels, and the SDK now migrates your packages for you.

I skipped writing up 3.38 through 3.47, so this post covers what actually matters for upgrading today. Half of it is the official release highlights. The other half is a small lab I ran on Flutter 3.50.1: a brand-new project, an old-style `material.dart` app migrated for real, and a package walked from Dart 3.12 to 3.14 with the new `dart migrate` tool. Where something comes only from the release notes (mostly iOS/macOS items — I am on Linux), I say so.

## The headline: `material.dart` is deprecated

Flutter 3.50 formally deprecates the coupled `package:flutter/material.dart` and `package:flutter/cupertino.dart` libraries (they were split into standalone `material_ui` and `cupertino_ui` packages in 3.47). New projects created with `flutter create` now import `package:material_ui/material_ui.dart` by default — I verified this on a fresh project in the lab, pubspec included.

This is a deprecation, not a removal. Your app still compiles. But every `flutter analyze` on 3.50 now tells you about it:

```
info • 'package:flutter/material.dart' is deprecated and shouldn't be used.
Use package:material_ui/material_ui.dart instead.
This feature was deprecated after v3.47.0-0.0.pre • deprecated_member_use
```

## Migrating an existing app: the sequence that worked

The official migration guide says to run `dart fix --apply --code=migrate_design_widgets`. I tried exactly that first, on an old-style app, and got: **"Nothing to fix!"** The automated fix does nothing until the new packages are in your pubspec. The sequence that actually worked:

```bash
# 1. Add the standalone packages FIRST
flutter pub add material_ui cupertino_ui

# 2. NOW the codemod has something to fix
dart fix --apply --code=migrate_design_widgets
# lib/main.dart       migrate_design_widgets - 1 fix
# test/widget_test.dart migrate_design_widgets - 1 fix
# 2 fixes made in 2 files.
```

After that, `flutter analyze` went quiet except for one leftover unused import in my throwaway test file. Order matters, and neither the release post nor the guide puts it in bold. Now you know.

## Dart 3.14: `dart migrate` walks your package up versions

Updating a package across SDK versions used to mean guessing which lints would break at each step. `dart migrate` does it one version at a time: prepare (apply `dart fix` changes needed *before* the bump), bump the SDK constraint, repeat.

I ran it on a 10-line package pinned to Dart 3.12 with `final` parameters — a compile error since 3.13:

```bash
dart pub get            # required first, or the tool fails updating package_config
dart migrate --dry-run  # preview: 2 prepare changes (avoid_final_parameters), constraint bump
dart migrate --apply --target-sdk=3.14.0
```

It removed the `final`s, bumped the constraint 3.12 → 3.13 → 3.14 in one run, and `dart analyze` finished clean. There is also an optional `--step=cleanup` pass that modernizes code (empty-class semicolons and friends) once you are on the new version. If you maintain packages, this tool alone is worth the upgrade.

## iOS/macOS: CocoaPods is freezing this month

From the release notes (not tested in my Linux lab): the CocoaPods trunk becomes read-only in **December 2026**. Starting with 3.50, disabling Swift Package Manager prints a warning on every Flutter CLI command, ahead of the fallback's removal. If you disabled SwiftPM to work around a build issue in the past, re-enable it now and fix whatever surfaces while it is still optional. Related: Flutter no longer tests on Intel Macs, and Xcode 27 / iOS 27 are the baseline for this release.

The good news from the same notes: iOS touch latency dropped by a full frame (16 ms at 60 Hz, 8 ms on ProMotion) thanks to earlier touch-event delivery in the engine.

## Android: AGP 9, Built-in Kotlin, stricter Intents

A fresh 3.50 project ships AGP **9.3.1**, **Gradle 9.5.0**, Kotlin plugin 2.4.20, Java 17, compile/target SDK 36, min SDK 24. Two things need your attention:

- **Built-in Kotlin.** Plugins that still apply the Kotlin Gradle Plugin manually will be scored down on pub.dev and will fail under AGP 10. Plugin authors need `flutter: ">=3.44.0"` as the minimum. Check your plugins before you blame your own Gradle files.
- **Intent hardening.** Release builds now ignore `route`, `dart_entrypoint`, and `cached_engine_id` extras from external Intents and reject engine flags like `--dart-flags` passed that way. Deep linking still works; the hole where any installed app could configure your engine at runtime is closed. If your release build suddenly ignores a flag you were passing, this is why.

## Direct native interop is stable

The multi-year project to kill platform-channel overhead is done: FFIgen for C/Objective-C and JNIgen for Java/Kotlin are stable, Pigeon's new native interop mode is in preview, and calls can be synchronous and run from background isolates. For plugin and native-integration work — my smart-home app talks to hundreds of devices in real time, so this one is personal — this replaces string-based plumbing with generated, type-safe bindings.

## The Flutter bits I noticed as an RTL person

- `WidgetSpan` widgets inside right-to-left text now render in natural reading order instead of reversing unexpectedly.
- Selection handles stay pointed at the selected text when LTR and RTL scripts mix, and dragging a selection handle in multi-line text no longer makes the screen jump.
- A new `Hyphens` enum controls whether soft hyphens appear visibly at line wraps (they now show automatically when a wrapped word breaks).
- `SliverClipRect` / `SliverClipRRect` and `itemExtentBuilder` on `ListView.separated` landed from community contributors — the sliver gap I wrote about back in my ShrinkWrap vs Slivers post keeps closing.

## My upgrade checklist from this release

1. `flutter pub add material_ui cupertino_ui`, *then* `dart fix --apply --code=migrate_design_widgets`.
2. Run `dart migrate --dry-run` on every package you publish; apply with `--target-sdk=3.14.0`.
3. Re-enable Swift Package Manager on iOS/macOS projects before the CocoaPods fallback disappears.
4. Audit plugin dependencies for Built-in Kotlin compatibility (AGP 9 / Gradle 9.5).
5. Smoke-test release builds: Intent extras and engine flags are stricter now.

One honest gap: I have not yet re-tested my [Myket Gradle mirror survival setup](/blog/survival-guide-myket-gradle/) against the new Gradle 9.5 toolchain. That is next on my list, and if the mirror path changes, it deserves its own update.

## Resources

- [What's new in Flutter 3.50](https://flutter.dev/blog/whats-new-in-flutter-3-50)
- [Announcing Dart 3.14](https://dart.dev/blog/announcing-dart-3-14)
- [Flutter 3.50 release notes](https://docs.flutter.dev/release/release-notes/release-notes-3.50.0)
- [Material and Cupertino migration guide](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui)
- [Dart migrate documentation](https://dart.dev/tools/dart-migrate)
