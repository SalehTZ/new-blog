---
title: "Alex Tz — Flutter apps & websites"
description: "Flutter developer building mobile apps and websites for startups and businesses. Contributor to the Flutter SDK."

# Everything below drives the custom homepage (layouts/partials/home/custom.html).
# Edit the copy here; the layout picks it up.

hero:
  status: "Open to new projects"
  title: "Mobile apps and websites, built by a developer whose code ships inside Flutter."
  text: "I'm Alex, a Flutter developer with 5+ years of experience. I design, build and publish cross-platform apps and fast websites for startups and small businesses, from the first sketch to the store release."
  primary: { label: "Start a project", href: "#contact" }
  secondary: { label: "See selected work", href: "#work" }
  proof:
    label: "flutter/flutter #169854"
    state: "merged"
    text: "Fixed text-selection toolbar alignment for right-to-left languages. Shipped in Flutter 3.35."
    href: "https://github.com/flutter/flutter/pull/169854"

stats:
  - { value: "5+", label: "years building with Flutter" }
  - { value: "SDK", label: "merged pull requests in Flutter itself" }
  - { value: "2", label: "of my own apps live in Android stores" }
  - { value: "pub.dev", label: "published Dart package, json2dartgen" }

work:
  heading: "Selected work"
  intro: "Client projects are described without names; I'm happy to walk you through them on a call."
  items:
    - title: "Smart-home control app"
      kind: "Client · IoT manufacturer"
      text: "One Flutter codebase that controls home devices from phone, desktop and browser. Talks to hundreds of devices at once over UDP and MQTT, with live state updates."
      panel: "UDP · MQTT · real-time"
      tags: ["Flutter", "MQTT", "UDP", "Riverpod", "Desktop + Web"]
    - title: "Food-truck finder"
      kind: "Client · consumer app"
      text: "A discovery app with custom map interactions and live vendor locations. Menus open instantly, which roughly halved the time people spent looking for food."
      panel: "Live map · vendor tracking"
      tags: ["Flutter", "Maps", "Realtime", "Geolocation"]
    - title: "QamarNama"
      kind: "My product · released"
      text: "A Persian lunar-calendar app that answers one question at a glance: is the moon in Scorpio today? Jalali calendar, right-to-left UI, published on two app stores."
      panel: "RTL · Jalali calendar"
      tags: ["Flutter", "RTL", "Localization"]
      links:
        - { label: "Cafe Bazaar", href: "https://cafebazaar.ir/app/ir.salehtz.qamarnama.bazaar" }
        - { label: "Myket", href: "https://myket.ir/app/ir.salehtz.qamarnama.myket" }
    - title: "Mineroob"
      kind: "My product · released"
      text: "A modern, ad-free Minesweeper for Android with three difficulty tiers and fully offline play. Small, fast, and polished down to the tap feedback."
      panel: "Offline · no ads"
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
    - { label: "Telegram", href: "https://t.me/anonytz" }
    - { label: "LinkedIn", href: "https://linkedin.com/in/salehtz" }
    - { label: "GitHub", href: "https://github.com/salehtz" }
---
