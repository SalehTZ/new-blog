---
title: "تازه‌های Flutter 3.50 و Dart 3.14 — و مهاجرتِ جواب داد"
date: "2026-12-13T10:00:00+03:30"
draft: false
description: "Flutter 3.50 کتابخونه‌ی material.dart رو deprecated کرده، Dart 3.14 ابزار dart migrate رو اضافه کرده و CocoaPods هم همین ماه فریز می‌شه. مهاجرت رو روی یه اپ واقعی از نوع قدیمی اجرا کردم — اینم ترتیب دقیقی که جواب داد، و اونی که هیچ کاری نکرد."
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

Flutter 3.50 و Dart 3.14 روز ۱۱ نوامبر ۲۰۲۶ منتشر شدن (3.50.2 هم روز ۴ دسامبر اومد)، و این اولین ریلیزیه که می‌شه شکل آینده‌ی Flutter رو توش راحت دید: کتابخونه‌های دیزاین دارن از فریم‌ورک جدا می‌شن، برای صدا زدن کد نیتیو دیگه لازم نیست از platform channel استفاده کنیم، و خود SDK حالا پکیج‌هاتون رو براتون مایگریت می‌کنه.

من رایت‌آپ‌های 3.38 تا 3.47 رو جا انداختم، پس این پست روی چیزی تمرکز می‌کنه که واقعا برای آپگرید امروز مهمه. نصفش هایلایت‌های رسمی ریلیزه. نصف دیگه‌ش یه لَب کوچیکه که روی Flutter 3.50.1 اجرا کردم: یه پروژه‌ی کاملا جدید، یه اپ قدیمیِ material.dart که واقعا مایگریتش کردم، و یه پکیج که با ابزار جدید `dart migrate` از Dart 3.12 به 3.14 بردمش بالا. هرجا چیزی فقط از ریلینوت‌ها اومده (بیشتر موارد iOS/macOS — من روی لینوکس هستم)، همونجا می‌گم.

## تیتر اصلی: `material.dart` منسوخ شد

Flutter 3.50 کتابخونه‌های به‌هم‌چسبیده‌ی `package:flutter/material.dart` و `package:flutter/cupertino.dart` رو رسما deprecated کرده (این‌ها توی نسخه‌ی 3.47 به پکیج‌های جداگونه‌ی `material_ui` و `cupertino_ui` تقسیم شدن). پروژه‌های جدیدی که با `flutter create` ساخته می‌شن حالا به صورت پیش‌فرض از `package:material_ui/material_ui.dart` ایمپورت می‌کنن — این رو روی یه پروژه‌ی تازه توی لَب چک کردم، پاب‌اسپک هم شاملش بود.

این یه deprecationـه، نه حذف. اپ‌تون هنوز کامپایل می‌شه. ولی هر بار `flutter analyze` روی نسخه‌ی 3.50 بهتون این رو می‌گه:

{{% ltr %}}

```
info • 'package:flutter/material.dart' is deprecated and shouldn't be used.
Use package:material_ui/material_ui.dart instead.
This feature was deprecated after v3.47.0-0.0.pre • deprecated_member_use
```

{{% /ltr %}}

## مایگریت یه اپ موجود: ترتیبی که جواب داد

راهنمای رسمی مایگریشن می‌گه دستور `dart fix --apply --code=migrate_design_widgets` رو اجرا کنید. من دقیقا همون رو اول کار، روی یه اپ قدیمی امتحان کردم و این رو گرفتم: **«Nothing to fix!»** فیکس خودکار تا وقتی پکیج‌های جدید توی پاب‌اسپک‌تون نباشن، هیچ کاری نمی‌کنه. ترتیبی که واقعا جواب داد:

{{% ltr %}}

```bash
# 1. Add the standalone packages FIRST
flutter pub add material_ui cupertino_ui

# 2. NOW the codemod has something to fix
dart fix --apply --code=migrate_design_widgets
# lib/main.dart       migrate_design_widgets - 1 fix
# test/widget_test.dart migrate_design_widgets - 1 fix
# 2 fixes made in 2 files.
```

{{% /ltr %}}

بعد از این، `flutter analyze` آروم شد، به جز یه ایمپورت اضافه‌ی استفاده‌نشده توی فایل تستِ دور‌ریختنی من. ترتیب کار مهمه، و نه پست ریلیز و نه راهنما این رو بولد نکردن. حالا شما می‌دونید.

## Dart 3.14: ابزار `dart migrate` پکیج‌تون رو نسخه به نسخه بالا می‌بره

قبلا آپدیت یه پکیج بین نسخه‌های SDK یعنی حدس زدن اینکه هر مرحله کدوم لینت‌ها می‌شکنن. ابزار `dart migrate` این کار رو یه نسخه‌یه انجام می‌ده: آماده‌سازی (اعمال تغییرات `dart fix` که باید *قبل* از بامپ انجام بشن)، بامپ کردن محدودیت SDK، و تکرار.

من این رو روی یه پکیج ۱۰ خطی که روی Dart 3.12 قفل شده بود و پارامترهای `final` داشت اجرا کردم — چیزی که از نسخه‌ی 3.13 به بعد خطای کامپایله:

{{% ltr %}}

```bash
dart pub get            # required first, or the tool fails updating package_config
dart migrate --dry-run  # preview: 2 prepare changes (avoid_final_parameters), constraint bump
dart migrate --apply --target-sdk=3.14.0
```

{{% /ltr %}}

`final`ها رو حذف کرد، محدودیت SDK رو توی یه اجرا از 3.12 ← 3.13 ← 3.14 برد بالا، و `dart analyze` تمیز تموم شد. یه پاس اختیاری `--step=cleanup` هم هست که وقتی روی نسخه‌ی جدید نشستید، کد رو مدرن می‌کنه (مثل سمکالن‌های ته کلاس‌های خالی و رفیقاش). اگه پکیج منتشر می‌کنید، این ابزار به تنهایی ارزش آپگرید رو داره.

## iOS/macOS: CocoaPods همین ماه فریز می‌شه

از ریلینوت‌ها (توی لَب لینوکسی من تست نشده): ترنک CocoaPods توی **دسامبر ۲۰۲۶** رید-اونلی می‌شه. از نسخه‌ی 3.50 به بعد، غیرفعال کردن Swift Package Manager روی هر دستور CLI فلاتر یه وارنینگ می‌ده، قبل از اینکه اون fallback کلا حذف بشه. اگه قبلا SwiftPM رو برای دور زدن یه مشکل بیلد غیرفعال کرده بودید، الان دوباره فعالش کنید و هرچی رو می‌شه رو درست کنید، تا وقتی گزینه‌ست. مورد مرتبط: فلاتر دیگه روی مک‌های اینتل تست نمی‌گیره، و مبنای این ریلیز Xcode 27 / iOS 27 هستن.

خبر خوب از همون ریلینوت‌ها: تأخیر لمس در iOS به اندازه‌ی یه فریم کامل کم شد (۱۶ میلی‌ثانیه روی 60Hz و ۸ میلی‌ثانیه روی ProMotion)، چون ایونت‌های لمس زودتر از engine تحویل داده می‌شن.

## Android:‏ AGP 9، Built-in Kotlin و Intentهای سخت‌گیرتر

یه پروژه‌ی تازه‌ی 3.50 با AGP **9.3.1**، **Gradle 9.5.0**، پلاگین کاتلین 2.4.20، جاوا 17، compile/target SDK 36 و min SDK 24 میاد. دو تا نکته نیاز به توجه‌تون داره:

- **Built-in Kotlin.** پلاگین‌هایی که هنوز Kotlin Gradle Plugin رو دستی اعمال می‌کنن، توی pub.dev امتیاز پایین‌تری می‌گیرن و زیر AGP 10 بیلد نمی‌شن. نویسنده‌های پلاگین باید حداقل `flutter: ">=3.44.0"` رو بذارن. قبل از اینکه گناه رو بندازید گردن فایل‌های گریدل خودتون، پلاگین‌هاتون رو چک کنید.
- **سخت‌گیری Intent.** بیلدهای ریلیز حالا اکسترهای `route`، `dart_entrypoint` و `cached_engine_id` رو از Intentهای خارجی نادیده می‌گیرن و فلگ‌های انجینی مثل `--dart-flags` رو که از اون راه می‌رسن رد می‌کنن. دیپ‌لینکینگ هنوز کار می‌کنه؛ اون حفره‌ای که هر اپ نصب‌شده‌ای می‌تونست انجین‌تون رو توی ران‌تایم کانفیگ کنه، بسته شد. اگه بیلد ریلیزتون یهو فلگی رو که می‌فرستادید نادید گرفت، دلیلش اینه.

## اینترآپ نیتیو مستقیم پایدار شد

پروژه‌ی چندساله‌ی کشتنِ سربار platform channel بالاخره تموم شد: FFIgen برای C/Objective-C و JNIgen برای Java/Kotlin پایدار شدن، مود نیتیو جدید Pigeon توی پریویوه، و صدا زدن‌ها می‌تونن سینکرون باشن و از ایزولیت‌های پس‌زمینه اجرا بشن. برای کارهای پلاگین و اینترگریشن نیتیو — اپ اسمارت‌هوم من با صدها دیوایس به صورت رییل‌تایم حرف می‌زنه، پس این یکی شخصیه برام — این، لوله‌کشی‌های رشته‌مبنا رو با بایندینگ‌های تولیدشده و تایپ‌سیف جایگزین می‌کنه.

## چیزهای فلاتری که به چشمم اومد به‌عنوان یه آدم RTL

- ویجت‌های `WidgetSpan` داخل متن راست‌به‌چپ حالا به ترتیب طبیعی خوندن رندر می‌شن، به جای اینکه غیرمنتظره برعکس بشن.
- دستگیره‌های سلکشن وقتی اسکریپت‌های LTR و RTL قاطی می‌شن، رو به متن سلکت‌شده می‌مونن، و درگ کردن دستگیره‌ی بالا توی متن چندخطی دیگه صفحه رو نمی‌پرونه.
- یه اینام جدید به اسم `Hyphens` کنترل می‌کنه که هایفن‌های نرم (soft hyphen) موقع شکستن خط به صورت مرئی دیده بشن یا نه (حالا وقتی یه کلمه‌ی شکسته می‌شه، خودکار نشون داده می‌شن).
- `SliverClipRect` / `SliverClipRRect` و `itemExtentBuilder` روی `ListView.separated` از کانتریبیوترهای کامیونیتی لند شدن — اون خلأ اسلیوری که توی پست ShrinkWrap vs Slivers نوشتم، هی داره پرتر می‌شه.

## چک‌لیست آپگرید من برای این ریلیز

1. اول `flutter pub add material_ui cupertino_ui`، *بعد* ‏`dart fix --apply --code=migrate_design_widgets`.
2. روی هر پکیجی که منتشر می‌کنید `dart migrate --dry-run` اجرا کنید؛ با `--target-sdk=3.14.0` اعمالش کنید.
3. قبل از اینکه fallback کاکوآپادز ناپدید بشه، Swift Package Manager رو روی پروژه‌های iOS/macOS دوباره فعال کنید.
4. وابستگی‌های پلاگین‌تون رو از نظر سازگاری با Built-in Kotlin بررسی کنید (AGP 9 / Gradle 9.5).
5. بیلدهای ریلیز رو اسموک تست کنید: اکستراهای Intent و فلگ‌های انجین حالا سخت‌گیرترن.

یه خلأ صادقانه: من هنوز ستاپ [میرور Gradle مایکت](/blog/survival-guide-myket-gradle/) رو با تول‌چین جدید Gradle 9.5 دوباره تست نکردم. این نفر بعدی لیستمه، و اگه مسیر میرور عوض بشه، آپدیت خودش رو می‌خواد.

## منابع

- [تازه‌های Flutter 3.50](https://flutter.dev/blog/whats-new-in-flutter-3-50)
- [معرفی Dart 3.14](https://dart.dev/blog/announcing-dart-3-14)
- [ریلینوت Flutter 3.50](https://docs.flutter.dev/release/release-notes/release-notes-3.50.0)
- [راهنمای مایگریشن Material و Cupertino](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui)
- [مستندات Dart migrate](https://dart.dev/tools/dart-migrate)
