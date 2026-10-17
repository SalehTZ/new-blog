---
title: "About"
date: 2025-07-22T10:00:00+03:30
draft: false
description: "Alex Tz, Flutter developer building mobile apps and websites for clients, and a contributor to the Flutter SDK."

# The body below is the personal story; everything else here drives layouts/about/single.html.

donate: true
eyebrow: "About"
headline: "I build Flutter apps and websites, and I fix Flutter when it gets in the way."

facts:
  - { label: "Works", value: "Remotely, UTC+3:30" }
  - { label: "Experience", value: "5+ years with Flutter" }
  - { label: "Speaks", value: "English, Persian" }

principles:
  heading: "How I work"
  items:
    - title: "Small releases, early and often"
      text: "You get a build to install every week. Problems show up while they are still cheap to fix, and you always know where the project stands."
    - title: "Right-to-left is not an afterthought"
      text: "Persian, Arabic and Hebrew layouts, native digits and local calendars are built in from day one. My fix for right-to-left text selection is part of Flutter itself."
    - title: "Tested like it matters"
      text: "Unit tests for the logic, end-to-end runs against the real thing, and release builds checked on real devices before anything reaches your users."
    - title: "Plain updates, no surprises"
      text: "Short written updates: what is done, what is next, and what is blocked. If something will take longer than planned, you hear it from me first."

experience:
  heading: "Experience"
  items:
    - when: "2024 – now"
      role: "Flutter developer"
      where: "NewElectron · smart-home and IoT"
      href: "https://newelectron.ir"
      text: "Build and maintain a multi-platform control app for phone, tablet, desktop and web that talks to hundreds of devices in real time over UDP and MQTT."
    - when: "2023 – 2024"
      role: "Junior Flutter developer"
      where: "Food-tech startup"
      text: "Built a food-truck discovery app with custom map interactions and live vendor tracking. Instant menu access roughly halved the time people spent looking for food."
    - when: "Ongoing"
      role: "Independent products"
      where: "Self-published"
      text: "[Harfako](/projects/harfako/), [QamarNama](/projects/qamarnama/) and [Mineroob](/projects/mineroob/) on Cafe Bazaar and Myket, and [Snag](/projects/snag/), an open-source downloader for four platforms."
    - when: "Degree"
      role: "B.Sc. Computer Science"
      where: "Shahid Bahonar University of Kerman"

opensource:
  heading: "Open source"
  intro: "Public code you can read before you hire me."
  items:
    - title: "Flutter SDK"
      text: "Merged pull requests in the Flutter framework, including the right-to-left text-selection toolbar fix shipped in Flutter 3.35 and a fix for a long-standing platform-view issue."
      meta: "flutter/flutter · merged PRs"
      href: "https://github.com/flutter/flutter/pulls?q=is%3Apr+author%3ASalehTZ"
    - title: "Snag"
      text: "A media downloader for Linux, Windows, macOS and Android from one Flutter codebase, with its own bilingual landing site."
      meta: "GPL-3.0 · Flutter + Kotlin"
      href: "https://github.com/SalehTZ/snag"
    - title: "json2dartgen"
      text: "A CLI that generates Dart models from JSON, with fromJson/toJson, copyWith and snake_case handling."
      meta: "pub.dev package"
      href: "https://pub.dev/packages/json2dartgen"
    - title: "flutter_poolakey"
      text: "Upgraded Cafe Bazaar's official in-app billing plugin to the current Android SDK and Gradle tooling."
      meta: "cafebazaar/flutter_poolakey #36"
      href: "https://github.com/cafebazaar/flutter_poolakey/pull/36"

toolbox:
  heading: "Toolbox"
  groups:
    - name: "Mobile and desktop"
      items: ["Flutter", "Dart", "Kotlin", "Java", "Riverpod", "Bloc"]
    - name: "Web"
      items: ["Flutter Web", "Hugo", "HTML and CSS", "Django"]
    - name: "Backend and data"
      items: ["Firebase", "Appwrite", "Python", "Go", "REST", "GraphQL", "MQTT", "WebSocket"]
    - name: "Shipping"
      items: ["Docker", "Nginx", "Linux servers", "GitHub Actions", "App store releases", "n8n"]

contact:
  heading: "Let's build something."
  text: "Tell me what you want to build and when you need it. I reply within one working day."
  email: "mstalebizadeh@gmail.com"
  subject: "New project enquiry"
  links:
    - { label: "Send a project brief", href: "/hire/", internal: true }
    - { label: "Telegram", href: "https://t.me/anonytz" }
    - { label: "LinkedIn", href: "https://linkedin.com/in/salehtz" }
    - { label: "GitHub", href: "https://github.com/salehtz" }
---

I build apps that have to hold up in the real world: on mid-range Android phones, in right-to-left languages, on unreliable networks, and on the desktop as well as the phone.

Most of my work is in Flutter. When Flutter itself got in the way, I fixed it: my pull requests are merged into the framework and ship to every Flutter developer. Reading the source instead of guessing is the habit you get on your project too.

Alongside client work I publish my own products, three apps in app stores and an open-source tool for four platforms. Taking them from design to store listing to support is why I think about your users and your launch, not only the code.
