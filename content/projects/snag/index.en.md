---
title: "Snag"
date: 2026-10-05T10:00:00+03:30
draft: false
description: "Open-source media downloader for Linux, Windows, macOS and Android, plus its bilingual landing site"
weight: 10
donate: "snag"
showDate: false
showAuthor: false
showReadingTime: false
showTableOfContents: false
showHero: false
---

An open-source media downloader for Linux, Windows, macOS and Android, built from one Flutter codebase, with its own bilingual landing site.

<!--more-->

{{< badge >}}Open source · GPL-3.0{{< /badge >}}

Paste a link from YouTube, Instagram, TikTok, SoundCloud, Vimeo or about a thousand other sites, pick video or audio and a quality, and Snag handles the rest: queue, progress, retries and a searchable library.

## What I built

- **One engine, two backends.** A Dart engine drives the official yt-dlp binary on desktop. On Android a Kotlin bridge runs it through youtubedl-android. yt-dlp prints machine-readable progress, so one parser serves every platform.
- **Self-managing dependencies.** On desktop, first run fetches yt-dlp, ffmpeg and Deno, then keeps yt-dlp up to date.
- **English and Persian.** Full right-to-left layout, Persian digits and Jalali dates, and any community translation file shows up in the language picker automatically.
- **Tested for real.** Unit tests, plus end-to-end tests that install the real tools, download a video, convert it to MP3 and cancel a job.
- **The website.** A static, bilingual landing page with real screenshots, structured data and social cards, deployed on GitHub Pages.

{{< gallery >}}
  <img src="desk-1.webp" class="grid-w100" alt="Snag home screen on desktop, dark theme" />
  <img src="en-1.webp" class="grid-w33" alt="Snag home screen on Android" />
  <img src="en-2.webp" class="grid-w33" alt="Download options sheet with quality picker" />
  <img src="en-3.webp" class="grid-w33" alt="Download queue with progress" />
  <img src="desk-2.webp" class="grid-w100" alt="Snag download queue on desktop, light theme" />
{{< /gallery >}}

**Stack:** Flutter, Dart, Kotlin, yt-dlp, ffmpeg, GitHub Actions, GitHub Pages

{{< button href="https://salehtz.github.io/snag/" target="_blank" >}}Website{{< /button >}}
{{< button href="https://github.com/SalehTZ/snag" target="_blank" >}}Source on GitHub{{< /button >}}
