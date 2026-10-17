---
title: "Alex Tz — Flutter apps & websites"
description: "Flutter developer building mobile apps and websites for startups and businesses. Contributor to the Flutter SDK."

# Everything below drives the custom homepage (layouts/partials/home/custom.html).
# Edit the copy here; the layout picks it up.

hero:
  status: "Open to new projects"
  title: "Mobile apps and websites, built by a developer whose code ships inside Flutter."
  text: "I'm Alex, a Flutter developer with 5+ years of experience. I design, build and publish cross-platform apps and fast websites for startups and small businesses, from the first sketch to the store release."
  primary: { label: "Start a project", href: "/hire/" }
  secondary: { label: "See selected work", href: "#work" }
  proof:
    label: "flutter/flutter #169854"
    state: "merged"
    text: "Fixed text-selection toolbar alignment for right-to-left languages. Shipped in Flutter 3.35."
    href: "https://github.com/flutter/flutter/pull/169854"

stats:
  - { value: "5+", label: "years building with Flutter" }
  - { value: "SDK", label: "merged pull requests in Flutter itself" }
  - { value: "3", label: "of my own apps live in app stores" }
  - { value: "pub.dev", label: "published Dart package, json2dartgen" }

work:
  heading: "Selected work"
  intro: "Client projects are described without names; I'm happy to walk you through them on a call."
  items:
    - title: "Smart-home control app"
      kind: "Client · IoT manufacturer"
      text: "One Flutter codebase that controls home devices from phone, tablet, desktop and browser. Talks to hundreds of devices at once over UDP and MQTT, with live state updates."
      image: "img/work/smart-home.webp"
      alt: "Dark dashboard of a smart-home app showing room tabs and device cards for lights, curtains, climate and music"
      tags: ["Flutter", "MQTT", "UDP", "Riverpod", "Desktop + Web"]
    - title: "Food-truck finder"
      kind: "Client · consumer app"
      text: "A discovery app with custom map interactions and live vendor locations. Menus open instantly, which roughly halved the time people spent looking for food."
      image: "img/work/food-truck.webp"
      alt: "Three phone screens of the food-truck app with sample data: home, a map of nearby trucks, and a truck's menu"
      tags: ["Flutter", "Maps", "Realtime", "Geolocation"]
    - title: "Snag"
      kind: "Open source · app + website"
      text: "A media downloader for Linux, Windows, macOS and Android from one Flutter codebase. A Dart engine drives yt-dlp on desktop and a Kotlin bridge does it on Android. Full English and Persian UI, end-to-end tests, and its own bilingual landing site."
      image: "img/work/snag.webp"
      alt: "Snag running as a desktop window and on a phone, showing the paste-a-link screen"
      tags: ["Flutter", "Kotlin", "Desktop + Android", "i18n", "Static site"]
      links:
        - { label: "Website", href: "https://salehtz.github.io/snag/" }
        - { label: "Source on GitHub", href: "https://github.com/SalehTZ/snag" }
    - title: "Harfako"
      kind: "My product · released"
      text: "A Persian crossword game with a custom on-screen Farsi keyboard, daily challenges, a coin and hint economy, streaks and achievements, and in-app purchases for two app stores."
      image: "img/work/harfako.webp"
      alt: "Three phone screens of the Harfako crossword game: a puzzle grid, a solved puzzle, and dark mode"
      tags: ["Flutter", "RTL", "In-app purchases", "Game design"]
      links:
        - { label: "Cafe Bazaar", href: "https://cafebazaar.ir/app/ir.salehtz.jadvalino" }
        - { label: "Myket", href: "https://myket.ir/app/ir.salehtz.jadvalino" }
    - title: "QamarNama"
      kind: "My product · released"
      text: "A Persian lunar-calendar app that answers one question at a glance: is the moon in Scorpio today? Exact entry and exit times, Jalali calendar, a moon explorer, reminders, and a right-to-left UI."
      image: "img/work/qamarnama.webp"
      alt: "Three phone screens of QamarNama: day details, the Jalali calendar, and the moon explorer"
      tags: ["Flutter", "RTL", "Localization", "Astronomy"]
      links:
        - { label: "Cafe Bazaar", href: "https://cafebazaar.ir/app/ir.salehtz.qamarnama.bazaar" }
        - { label: "Myket", href: "https://myket.ir/app/ir.salehtz.qamarnama.myket" }
    - title: "Mineroob"
      kind: "My product · released"
      text: "A modern, ad-free Minesweeper for Android with three difficulty tiers, six color themes and fully offline play. Small, fast, and polished down to the tap feedback."
      image: "img/work/mineroob.webp"
      alt: "Three phone screens of Mineroob: the home screen, a game in progress, and theme settings"
      tags: ["Flutter", "Game logic", "Android"]
      links:
        - { label: "Cafe Bazaar", href: "https://cafebazaar.ir/app/ir.salehtz.minroob" }
        - { label: "Myket", href: "https://myket.ir/app/ir.salehtz.minroob" }

services:
  heading: "What I can build for you"
  items:
    - title: "Mobile apps"
      text: "iOS and Android from one Flutter codebase. I handle the design hand-off, the build, and the store submission."
    - title: "Websites and web apps"
      text: "Fast marketing sites, landing pages and dashboards that load quickly and rank well. This site is one of them."
    - title: "Backends and integrations"
      text: "Firebase, Appwrite, REST, GraphQL, MQTT and WebSockets, self-hosted on your own server with Docker and Nginx if you prefer."
    - title: "Rescue and upgrades"
      text: "Inherited a Flutter app that won't build, crashes, or is stuck on an old SDK? I upgrade it, fix it, and leave it documented."

process:
  heading: "How a project runs"
  items:
    - title: "Call and scope"
      text: "A free 30-minute call, then a written scope with a fixed price and timeline."
    - title: "Design first"
      text: "You click through a prototype before any code is written, so surprises happen early and cheaply."
    - title: "Weekly builds"
      text: "Every week you get a build to install and try. You see progress, not status reports."
    - title: "Launch and support"
      text: "I publish to the stores or your host, then fix any bug you find in the first 30 days at no cost."

writing:
  heading: "Writing"
  intro: "Notes on Flutter, Android tooling and self-hosting."
  count: 3
  excludeCategories: ["Bandit", "CTF", "OverTheWire"]

contact:
  heading: "Have an app or website in mind?"
  text: "Tell me what you want to build and when you need it. I reply within one working day."
  email: "mstalebizadeh@gmail.com"
  subject: "New project enquiry"
  links:
    - { label: "Send a project brief", href: "/hire/", internal: true }
    - { label: "Telegram", href: "https://t.me/anonytz" }
    - { label: "LinkedIn", href: "https://linkedin.com/in/salehtz" }
    - { label: "GitHub", href: "https://github.com/salehtz" }
---
