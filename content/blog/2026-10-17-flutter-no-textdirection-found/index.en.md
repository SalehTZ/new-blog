---
title: "Flutter error: No TextDirection found, and how to fix it"
date: "2026-10-17T09:30:00+03:30"
draft: false
description: "What Flutter's No TextDirection found assertion means, the two places it usually comes from, and how to write start/end layouts that work in right-to-left languages."
tags:
  - "Flutter"
  - "RTL"
  - "Localization"
  - "Debugging"
categories:
  - "Flutter"
slug: "flutter-no-textdirection-found"
---

You run a widget test, or open a screen you just changed, and the console prints this:

```text
No TextDirection found.
To resolve EdgeInsetsDirectional properties, it must be provided with a TextDirection.
This error usually occurs when EdgeInsetsDirectional is used in a widget without a Directionality
ancestor.
Typically, the Directionality widget is introduced by the MaterialApp or WidgetsApp widget at the
top of your application widget tree.
```

<!--more-->

I wrote that wording. Until July 2025, `AlignmentDirectional.resolve`, `EdgeInsetsDirectional.resolve` and the resolver for mixed border radii all checked `assert(direction != null)` and nothing else. That tells you something is null and gives you no idea what to do about it. I replaced those asserts with one shared helper, `debugCheckCanResolveTextDirection`, in three small pull requests: [#172096](https://github.com/flutter/flutter/pull/172096), [#172099](https://github.com/flutter/flutter/pull/172099) and [#172100](https://github.com/flutter/flutter/pull/172100). This post is the longer explanation behind the message.

## What the error is telling you

Layout values in Flutter come in two kinds. `EdgeInsets.only(left: 16)` always means the left side. `EdgeInsetsDirectional.only(start: 16)` means the side where reading starts: the left in English, the right in Persian, Arabic and Hebrew.

A directional value can't turn into a pixel offset on its own. It needs a `TextDirection`, and it takes one from the nearest `Directionality` widget above it in the tree. `MaterialApp` and `WidgetsApp` both put a `Directionality` at the top of your app, so you rarely think about it. The error appears when a directional value gets resolved somewhere that has none.

## Where it usually comes from

Widget tests are the most common source. Pump a widget with no app around it and any `EdgeInsetsDirectional` inside it fails during layout:

```dart
await tester.pumpWidget(
  const Padding(
    padding: EdgeInsetsDirectional.only(start: 16),
    child: SizedBox(),
  ),
);
```

Wrap it in a `Directionality` (or a `MaterialApp`) and it passes:

```dart
await tester.pumpWidget(
  const Directionality(
    textDirection: TextDirection.ltr,
    child: Padding(
      padding: EdgeInsetsDirectional.only(start: 16),
      child: SizedBox(),
    ),
  ),
);
```

The other source is code that calls `resolve` itself. A `CustomPainter` has no `BuildContext`, so if it holds an `EdgeInsetsGeometry`, you have to give it a direction. Read the direction in `build` and pass it down:

```dart
class BadgePainter extends CustomPainter {
  const BadgePainter({required this.padding, required this.textDirection});

  final EdgeInsetsGeometry padding;
  final TextDirection textDirection;

  @override
  void paint(Canvas canvas, Size size) {
    final EdgeInsets resolved = padding.resolve(textDirection);
    // Draw using resolved.left and resolved.right.
  }

  @override
  bool shouldRepaint(BadgePainter old) =>
      old.padding != padding || old.textDirection != textDirection;
}
```

```dart
CustomPaint(
  painter: BadgePainter(
    padding: const EdgeInsetsDirectional.only(start: 16, end: 4),
    textDirection: Directionality.of(context),
  ),
)
```

`textDirection` belongs in `shouldRepaint`, otherwise the painter keeps its old layout when the direction changes. I re-ran all three snippets on Flutter 3.50.1 while publishing this, and the first one still produces the message at the top of this post, word for word.

## Why the directional classes are worth using

Fixed left and right values are what break first when you add a right-to-left language. Most of them have a directional twin:

| Fixed to a side | Follows reading direction |
|---|---|
| `EdgeInsets.only(left: 16)` | `EdgeInsetsDirectional.only(start: 16)` |
| `Alignment.centerLeft` | `AlignmentDirectional.centerStart` |
| `BorderRadius.only(topLeft: r)` | `BorderRadiusDirectional.only(topStart: r)` |
| `Positioned(left: 0)` | `PositionedDirectional(start: 0)` |
| `TextAlign.left` | `TextAlign.start` |

To find the fixed ones in an existing app, a rough grep catches the single-line cases:

```bash
grep -rnE "EdgeInsets\.(only\([^)]*(left|right):|fromLTRB)|Alignment\.(top|center|bottom)(Left|Right)|TextAlign\.(left|right)|Positioned\([^)]*(left|right):" lib/
```

Read the output as a list of places to decide, not a list to replace. A music player's seek bar and a phone number are usually left to right in every language.

## An RTL bug that stayed open for five years

Flutter's own text selection toolbar had the same kind of problem. [Issue #59306](https://github.com/flutter/flutter/issues/59306) was opened in June 2020: in a right-to-left layout, the Material toolbar that appears when you select text showed its buttons in the wrong order, its overflow menu didn't follow the layout direction, and the button padding was inconsistent.

[PR #169854](https://github.com/flutter/flutter/pull/169854) reworked the toolbar's layout logic for both directions, moved the button padding to `EdgeInsetsDirectional`, and added tests for the order of the buttons in RTL, including the overflow menu. It was merged in June 2025 and ships in Flutter 3.35 — I wrote about that one [in the 3.35 release post](/blog/flutter-3-35-0/).

A related one was smaller. `RawScrollbar.padding` was typed as `EdgeInsets`, so you couldn't pass it an `EdgeInsetsDirectional` even if you wanted to. [PR #172056](https://github.com/flutter/flutter/pull/172056) widened the type to `EdgeInsetsGeometry`. Existing code keeps working because `EdgeInsets` is a subclass. If a widget you use takes `EdgeInsets` where it should take `EdgeInsetsGeometry`, it's worth a pull request.

## Checking your own app in RTL

You don't need a Persian phone. To flip a whole app while you work on it, force the direction above the home screen:

```dart
MaterialApp(
  builder: (context, child) =>
      Directionality(textDirection: TextDirection.rtl, child: child!),
  home: const HomeScreen(),
)
```

To test it the way users get it, set a right-to-left locale and add the Flutter localization delegates. Flutter derives the direction from the locale:

```dart
MaterialApp(
  locale: const Locale('fa'),
  supportedLocales: const [Locale('fa'), Locale('en')],
  localizationsDelegates: GlobalMaterialLocalizations.delegates,
  home: const HomeScreen(),
)
```

Both versions passed in a widget test on 3.50.1, with an `EdgeInsetsDirectional` padding on the screen and no assertion.

On 3.50 the framework also fixed `WidgetSpan` ordering inside right-to-left text and the selection handles when LTR and RTL scripts mix. The details are in [what's new in Flutter 3.50](/blog/flutter-3-50-0/) — the release that deprecated `material.dart`, if you are upgrading anyway.

I build Flutter apps with right-to-left layouts from the first screen, and I can fix existing apps that only half work in RTL. If you have one, [send me a brief](/hire/).
