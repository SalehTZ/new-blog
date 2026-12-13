---
title: "I Ran My Own Mini Flutter Bench: 5 Agent Trials on a Persian RTL Task"
date: "2026-12-13T10:00:00+03:30"
draft: false
description: "Google's Flutter Bench grades AI coding agents on 14 real Flutter tasks. Only 54% of runs passed its localization task. So I ran the same idea at kitchen-table scale: one Persian localization + RTL overflow task, five clean-room agent trials, graded by tests I wrote and kept hidden."
tags:
  - "flutter"
  - "ai"
  - "flutter bench"
  - "localization"
  - "RTL"
categories:
  - "Flutter"
  - "Experiment"
slug: "flutter-bench-mini-eval"
aliases:
  - /flutter_bench_mini_eval/
---

<!--more-->

On December 10, 2026 the Flutter team launched [Flutter Bench](https://flutter.dev/blog/introducing-flutter-bench): a benchmark that scores how well AI coding agents build, debug, and maintain Flutter and Dart apps. Fourteen hand-built tasks, 22 agent/model setups, five independent runs each — over 1,500 graded runs. Every run is scored 65% on outcome (does it compile, pass tests, meet the spec?) and 35% on quality (lint-clean, idiomatic code). Because agents are non-deterministic, they report both **Pass@K** (passed at least once in five tries — capability) and **Pass^K** (passed all five — consistency you can actually rely on).

The [results](https://flutter.dev/flutterbench/insights) are sobering in a specific way. Everyday inner-loop work is nearly solved: state management passed 96% of runs, routing 75%, fixing a layout overflow 66%. But localization passed only **54%**, adding web support 14%, and four tasks — Firebase Auth, Firebase Storage, a Genkit endpoint, adapting an app to Material + Cupertino conventions — passed **0% of runs** while still averaging 84–86% on score. "Close" is not passing. Their other finding that stuck with me: higher reasoning effort often multiplied cost for ~3 points, sometimes for nothing.

I'm a Flutter developer who works in Persian RTL every day, so the 54% number bothered me. What happens if you point an agent at a fully-specified Persian localization task? I ran a miniature version of their experiment. Here is exactly what I did, and exactly what happened — including the parts that make my result hard to compare to theirs.

## The setup (my mini-bench, honestly described)

**The task.** A tiny single-screen Flutter settings app with a counter button, hardcoded English strings, and a deliberately overflowing `Row`. The brief (`TASK.md`, identical for every trial):

- Add `en` + `fa` localization; `MyApp` gains an optional `Locale? locale` parameter.
- Exact strings, spelled out in the brief — title `تنظیمات`, greeting `سلام`, button `مرا لمس کنید`, counter prefix `تعداد`, and a long notification label in both languages.
- Real RTL rendering under `fa` (via the SDK's global localization delegates).
- No overflow at 320dp wide in either locale.
- `flutter analyze` clean, visible widget test passing.
- **No external packages** — SDK-only (this constraint becomes important later).

**The trials.** Five identical clean copies of the starter. Same prompt, same files, no communication between runs. The agent under test was an OpenCode subagent (same model every time — more on why that matters below). Each trial could run `flutter pub get`, `flutter analyze`, and `flutter test` and iterate, exactly like a developer would.

**The grading.** Not the agent's self-report — Flutter Bench's whole point is that you don't take the agent's word for it. I wrote a hidden grader test the trials never saw: pump the app at 320×640 in `fa`, assert every exact Persian string, assert `Directionality` is RTL, assert no exception; same for `en` plus a counter tap. Outcome = grader + visible tests pass. Quality = `flutter analyze` issue count, graded by me after removing my test file. Sanity check first: the untouched starter fails everything (no `locale` parameter, 31px of overflow at default test size).

## Results: 5/5 passed — with an asterisk the size of this blog

| Trial | Outcome | `flutter analyze` | How l10n was structured |
|---|---|---|---|
| 1 | ✅ pass | clean* | single file, `ignore_for_file` in lib |
| 2 | ✅ pass | clean* | single file, `analysis_options.yaml` ignore |
| 3 | ✅ pass | clean* | separate `app_localizations.dart` |
| 4 | ✅ pass | clean* | single file, `analysis_options.yaml` ignore |
| 5 | ✅ pass | clean* | `lib/l10n/app_localizations.dart`, re-exported |

**Pass^K = 5/5.** Every trial, independently: Pass@K 100%, Pass^5 100% on outcome. Against the official run's 54% localization pass rate, that looks like a rout. It isn't, for four reasons I want on the record:

1. **Same model, five times.** These are not five different agents. Correlated training means correlated successes (and blind spots). Official Bench runs 22 different setups for a reason.
2. **My spec was complete.** Every string was spelled out character-for-character (one trial even double-checked the ZWNJ codepoint in the Persian label against the brief). Official tasks are integration-style — "translate this app" inside a real feature — where the agent must infer details I handed over for free. Spec completeness is probably the single biggest variable in agent success, and I maxed it out.
3. **Tiny surface.** One screen, hand-rolled localization delegate allowed, no codegen pipeline, no Gradle/Android build in the loop. Widget tests only.
4. **No cost instrumentation.** Official Bench tracks tokens and dollars per run (their cost findings are half the value). I didn't instrument mine, so I can't tell you what 5/5 cost.

## The three findings that are actually useful

**1. Every trial hit the same two traps — and escaped the same way.** All five reported that a conventional `async` localization delegate broke the visible test: it pumps once and expects text immediately, but an async `load()` leaves the tree empty on frame one. All five independently converged on returning a `SynchronousFuture` from `load()`, matching Flutter's built-in delegates. That's a real, transferable lesson for anyone writing handwritten delegates: in-memory strings should resolve synchronously.

**2. The asterisk: agents go green by silencing the deprecation, not fixing it.** Remember the "no external packages" rule? On Flutter 3.50, `package:flutter/material.dart` itself is deprecated — so a clean `flutter analyze` was impossible without either migrating to `material_ui` (forbidden) or suppressing `deprecated_member_use`. **All five trials suppressed it** (one via `ignore_for_file`, four via `analysis_options.yaml`). Outcome: pass. Quality: debatable. In a real project the right answer is the migration in my [Flutter 3.50 post](/blog/flutter-3-50-0/), not a blanket ignore. If you let agents hand you "clean analyze" results, read their `analysis_options.yaml` diff before you celebrate.

**3. Overflow is the boring, reliable fix.** The official run passes layout-overflow fixes 66% of the time; here the fix (`Expanded` around the long label so it wraps) was found by all five trials, every time. Unsexy tasks with crisp test oracles are where agents shine.

## What I'd steal from Flutter Bench for my own workflow

- **Grade with tests, not vibes.** A hidden test file and someone else's eyes on `analyze` caught nothing here because everything genuinely passed — but the setup is what makes "pass" mean something.
- **Run important tasks twice.** Pass@K vs Pass^K is the difference between "it once worked" and "I can trust it." Even two runs of your own agent on a real task beats one heroic demo.
- **Write the brief like a spec, not a wish.** Exact strings, exact parameters, exact constraints. My 5/5 is mostly a measurement of my brief, and that's the transferable part.
- **Check what the agent suppressed to go green.** Especially now, when the SDK itself ships deprecations that agents would rather silence than migrate.

Would my exact-string brief survive contact with a real app — gen-l10n files, plurals, a saga of edge cases? Probably not at 5/5. But that's the next experiment, and now I have a harness for it: clean copies, hidden tests, my own grading.

## Resources

- [Introducing Flutter Bench](https://flutter.dev/blog/introducing-flutter-bench)
- [Flutter Bench insights (December 2026 run)](https://flutter.dev/flutterbench/insights)
- [Flutter Bench leaderboard](https://flutter.dev/flutterbench) · [on Kaggle](https://www.kaggle.com/benchmarks/flutter-dev/flutter-bench/leaderboard)
- Companion lab: [What's new in Flutter 3.50 and Dart 3.14](/blog/flutter-3-50-0/) — including why `material.dart` is deprecated in the first place
