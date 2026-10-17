---
title: "QamarNama"
date: 2026-08-17T10:00:00+03:30
draft: false
description: "A Persian lunar-calendar app that tracks when the moon enters Scorpio"
weight: 30
showDate: false
showAuthor: false
showReadingTime: false
showTableOfContents: false
showHero: false
---

A Persian lunar-calendar app built around one everyday question: *"نکنه امروز قمر در عقربه؟"*, "is the moon in Scorpio today?"

<!--more-->

{{< badge >}}Released{{< /badge >}}

In Iranian tradition, many people avoid starting important things (a trip, a wedding, a contract) while the moon is in Scorpio. The information exists, but it is scattered across almanacs and websites. QamarNama puts it on a Jalali calendar you can read at a glance.

## What I built

- **Calendar first:** Scorpio days highlighted on a Jalali calendar, with exact entry and exit times calculated on the device, no internet needed.
- **Moon explorer:** scrub through time to see the moon's position and phase on any day.
- **Reminders:** a notification before the moon enters and leaves Scorpio.
- **Everything right-to-left:** layout, digits, dates and typography built for Persian from day one, with light, dark and gold themes.

{{< gallery >}}
  <img src="screen-1.webp" class="grid-w33" alt="Jalali calendar with Scorpio days highlighted" />
  <img src="screen-2.webp" class="grid-w33" alt="Day details with exact entry and exit times" />
  <img src="screen-3.webp" class="grid-w33" alt="Moon explorer" />
  <img src="screen-4.webp" class="grid-w33" alt="Yearly overview of Scorpio days" />
  <img src="screen-5.webp" class="grid-w33" alt="Dark theme" />
  <img src="screen-6.webp" class="grid-w33" alt="Reminder settings" />
{{< /gallery >}}

**Stack:** Flutter, Dart, on-device astronomical calculations, local notifications

{{< button href="https://cafebazaar.ir/app/ir.salehtz.qamarnama.bazaar" target="_blank" >}}Cafe Bazaar{{< /button >}}
{{< button href="https://myket.ir/app/ir.salehtz.qamarnama.myket" target="_blank" >}}Myket{{< /button >}}
