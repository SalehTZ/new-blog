---
title: "Flutter, React Native or Kotlin Multiplatform? How I'd choose in 2026"
date: "2026-10-17T09:10:00+03:30"
draft: false
description: "Five questions that decide between Flutter, React Native and Kotlin Multiplatform for a client app, from a Flutter developer who will say so when Flutter is the wrong pick."
tags:
  - "Flutter"
  - "React Native"
  - "Kotlin Multiplatform"
  - "Cross-platform"
categories:
  - "Flutter"
slug: "choosing-flutter-react-native-kotlin-multiplatform"
---

Comparison posts often come from someone selling one of the options, and I sell Flutter work, so discount what I say about it accordingly. What I can offer is the list of questions I'd ask before recommending anything, including the answers that point away from Flutter.

I last checked the state of all three in December 2026: Flutter 3.50, React Native with the New Architecture as its default, and Compose Multiplatform 1.12 with iOS support stable since May 2025.

<!--more-->

## What each one is built around

Flutter draws its own interface with its own rendering engine. Your design looks the same on every device, and the same code can run on phones, tablets, desktop and the web.

React Native uses JavaScript or TypeScript and React to drive the platform's own native views. The app looks native by default, and it suits teams that already write React.

Kotlin Multiplatform shares code written in Kotlin. The usual setup shares the business logic and keeps each platform's own UI, though Compose Multiplatform can share the interface too — and since May 2025 that iOS support is stable rather than a promise.

## 1. Should it look the same everywhere, or like each platform?

If the design is part of what you're selling, with custom components, animation or a strong brand, Flutter fits well. You control every pixel and you don't have to negotiate with two sets of platform widgets.

If the app should feel like iOS on iOS and like Android on Android, and pick up each new system look soon after it ships, React Native or native UI through Kotlin Multiplatform follows the platform more directly.

## 2. Who will maintain it?

The code outlives the contract. A team of React developers will move faster in React Native than in anything else. An Android team that knows Kotlin will be at home in Kotlin Multiplatform. With no team yet, decide on the other four questions. Dart will look familiar to anyone who writes Java, Kotlin, C# or TypeScript.

## 3. Which platforms do you need?

For iPhone and Android alone, all three work. Phones plus tablets, desktop and the web from one codebase is where Flutter is strongest. The smart-home control app I work on runs on phones, tablets, desktop and the web from one Flutter codebase, and [Snag](/projects/snag/), my open-source downloader, ships on Linux, Windows, macOS and Android from another.

## 4. How much of it is a website?

If the main product is a marketing site, a blog or documentation, I would not use Flutter. Flutter's own [web FAQ](https://docs.flutter.dev/platform-integration/web/faq#what-scenarios-are-ideal-for-flutter-on-the-web) says it plainly: "At this time, Flutter is not suitable for static websites with text-rich flow-based content. For example, blog articles benefit from the document-centric model that the web is built around, rather than the app-centric services that a UI framework like Flutter can deliver." The same page names progressive web apps, single-page apps and existing Flutter apps as the good fits, and now points Dart teams who want a static site at Jaspr — the framework the Flutter and Dart sites themselves run on.

This site is built with Hugo for that reason. A dashboard or tool that sits behind a login is a different matter, and Flutter handles it well.

## 5. What does it have to talk to?

Any of the three can call native code, and every bridge is code someone has to maintain. List the SDKs the app depends on, such as payments, maps, Bluetooth, a camera or a vendor's hardware, and check whether each has a maintained plugin for the framework you're considering. If the one SDK you can't avoid only ships in Swift and Kotlin, native UI with Kotlin Multiplatform has the least friction.

Snag needed a small Kotlin bridge on Android to run yt-dlp through youtubedl-android. That was easy for one library, and ten of them would cost real maintenance time.

## Where I land

When the answers are brand-first design, more than one platform and no existing team, I recommend Flutter. When two or more point elsewhere, such as a React team, a marketing site or a Kotlin shop, I say so.

If you're not sure where your project falls, describe it in a [project brief](/hire/) and I'll tell you what I'd pick, including when it isn't Flutter.
