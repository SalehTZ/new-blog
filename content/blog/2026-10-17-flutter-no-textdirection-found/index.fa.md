---
title: "خطای Flutter: No TextDirection found و راه درست کردنش"
date: "2026-10-17T09:30:00+03:30"
draft: false
description: "این assertion فلاتر یعنی چی، از کجا می‌آد، و چطور layout بنویسیم که در راست‌به‌چپ درست کار کنه."
tags:
  - "Flutter"
  - "RTL"
  - "Localization"
  - "Debugging"
categories:
  - "Flutter"
slug: "flutter-no-textdirection-found"
---

یه تست ویجت می‌نویسید، یا یه صفحه‌ای رو که تازه تغییر دادید باز می‌کنید، و کنسول این رو چاپ می‌کنه:

{{% ltr %}}

```text
No TextDirection found.
To resolve EdgeInsetsDirectional properties, it must be provided with a TextDirection.
This error usually occurs when EdgeInsetsDirectional is used in a widget without a Directionality
ancestor.
Typically, the Directionality widget is introduced by the MaterialApp or WidgetsApp widget at the
top of your application widget tree.
```

{{% /ltr %}}

<!--more-->

این متن رو من نوشتم. تا جولای ۲۰۲۵، `AlignmentDirectional.resolve`، ‏`EdgeInsetsDirectional.resolve` و resolver مربوط به border radiusهای ترکیبی فقط `assert(direction != null)` رو چک می‌کردن و تمام. یعنی فقط می‌گفتن یه چیزی nullـه و هیچ سرنخی نمی‌دادن که چیکارش کنید. من اون assertها رو با یه هلپر مشترک جایگزین کردم، `debugCheckCanResolveTextDirection`، توی سه پول‌ریکوئست کوچیک: [#172096](https://github.com/flutter/flutter/pull/172096)، [#172099](https://github.com/flutter/flutter/pull/172099) و [#172100](https://github.com/flutter/flutter/pull/172100). این پست توضیح بلندترِ پشت اون پیامه.

## این خطا داره چی می‌گه

مقادیر layout توی فلاتر دو جورن. `EdgeInsets.only(left: 16)` همیشه یعنی سمت چپ. `EdgeInsetsDirectional.only(start: 16)` یعنی سمت شروع خواندن: در انگلیسی چپ، در فارسی، عربی و عبری راست.

یه مقدار directional به تنهایی نمی‌تونه تبدیل به آفست پیکسلی بشه. یه `TextDirection` می‌خواد، و اون رو از نزدیک‌ترین ویجت `Directionality` بالای خودش توی درخت می‌گیره. ‏`MaterialApp` و `WidgetsApp` هر دو یه `Directionality` بالای اپ می‌ذارن، برای همین معمولا بهش فکر نمی‌کنید. خطا اون‌جایی می‌آد که یه مقدار directional جایی resolve بشه که هیچ directionی نداره.

## معمولا از کجا می‌آد

تست‌های ویجت شایع‌ترین منبعن. یه ویجت رو بدون اپ پامپ کنید و هر `EdgeInsetsDirectional` داخلش موقع layout خطا می‌ده:

{{% ltr %}}

```dart
await tester.pumpWidget(
  const Padding(
    padding: EdgeInsetsDirectional.only(start: 16),
    child: SizedBox(),
  ),
);
```

{{% /ltr %}}

دورش یه `Directionality` بذارید (یا یه `MaterialApp`) و پاس می‌شه:

{{% ltr %}}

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

{{% /ltr %}}

منبع دیگه کدیه که خودش `resolve` رو صدا می‌زنه. یه `CustomPainter` هیچ `BuildContext`ی نداره، پس اگه یه `EdgeInsetsGeometry` نگه داره، باید direction رو خودتون بهش بدید. direction رو توی `build` بخونید و پایین پاس بدید:

{{% ltr %}}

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

{{% /ltr %}}

‏`textDirection` باید توی `shouldRepaint` باشه، وگرنه وقتی جهت عوض می‌شه painter با layout قبلی می‌مونه. موقع انتشار این پست، هر سه اسنیپت رو روی Flutter 3.50.1 دوباره اجرا کردم و اولی هنوز دقیقا همون پیام بالای پست رو می‌ده، کلمه به کلمه.

## چرا کلاس‌های directional ارزش استفاده دارن

مقادیر ثابت چپ و راست اولین چیزی‌ان که با اضافه کردن یه زبان راست‌به‌چپ می‌شن. بیشترشون دوقلوی directional دارن:

| ثابت به یه سمت | دنبال جهت خواندن |
|---|---|
| `EdgeInsets.only(left: 16)` | `EdgeInsetsDirectional.only(start: 16)` |
| `Alignment.centerLeft` | `AlignmentDirectional.centerStart` |
| `BorderRadius.only(topLeft: r)` | `BorderRadiusDirectional.only(topStart: r)` |
| `Positioned(left: 0)` | `PositionedDirectional(start: 0)` |
| `TextAlign.left` | `TextAlign.start` |

برای پیدا کردن موارد ثابت توی یه اپ موجود، یه grep ساده موارد تک‌خطی رو می‌گیره:

{{% ltr %}}

```bash
grep -rnE "EdgeInsets\.(only\([^)]*(left|right):|fromLTRB)|Alignment\.(top|center|bottom)(Left|Right)|TextAlign\.(left|right)|Positioned\([^)]*(left|right):" lib/
```

{{% /ltr %}}

خروجی رو به‌عنوان لیستی از جاهایی بخونید که باید تصمیم بگیرید، نه لیستی که همه‌شون رو عوض کنید. سیگ‌بار یه موزیک‌پلیر و شماره تلفن معمولا در هر زبانی چپ‌به‌راستن.

## یه باگ RTL که پنج سال باز موند

تولبار انتخاب متنِ خود فلاتر هم همین مشکل رو داشت. [ایشو #59306](https://github.com/flutter/flutter/issues/59306) توی ژوئن ۲۰۲۰ باز شد: توی یه layout راست‌به‌چپ، تولبار متریالی که موقع انتخاب متن ظاهر می‌شه دکمه‌هاش به ترتیب اشتباه بودن، منوی overflowـش از جهت layout پیروی نمی‌کرد، و پدینگ دکمه‌ها ناهماهنگ بود.

[PR #169854](https://github.com/flutter/flutter/pull/169854) منطق layout تولبار رو برای هر دو جهت بازنویسی کرد، پدینگ دکمه‌ها رو به `EdgeInsetsDirectional` برد و تست‌هایی برای ترتیب دکمه‌ها در RTL اضافه کرد، شامل منوی overflow. توی ژوئن ۲۰۲۵ مرج شد و با Flutter 3.35 منتشر شد — درباره‌ش توی [پست ریلیز 3.35](/blog/flutter-3-35-0/) نوشتم.

یکی مربوط دیگه کوچیک‌تر بود. `RawScrollbar.padding` از نوع `EdgeInsets` بود، پس نمی‌شد بهش `EdgeInsetsDirectional` داد حتی اگه می‌خواستید. [PR #172056](https://github.com/flutter/flutter/pull/172056) تایپش رو به `EdgeInsetsGeometry` بازتر کرد. کدهای موجود کارشون رو ادامه می‌دن چون `EdgeInsets` زیرکلاسشه. اگه ویجتی که استفاده می‌کنید به جای `EdgeInsetsGeometry` یه `EdgeInsets` می‌گیره، ارزش یه پول‌ریکوئست رو داره.

## تست کردن اپ خودتون در RTL

برای این کار به گوشی فارسی نیاز ندارید. برای اینکه موقع کار کل اپ رو بچرخونید، direction رو بالای صفحه‌ی اصلی اجبار کنید:

{{% ltr %}}

```dart
MaterialApp(
  builder: (context, child) =>
      Directionality(textDirection: TextDirection.rtl, child: child!),
  home: const HomeScreen(),
)
```

{{% /ltr %}}

برای اینکه دقیقا مثل کاربرا تستش کنید، یه لوکال راست‌به‌چپ بذارید و delegateهای لوکالایزیشن فلاتر رو اضافه کنید. فلاتر جهت رو از لوکال درمی‌آره:

{{% ltr %}}

```dart
MaterialApp(
  locale: const Locale('fa'),
  supportedLocales: const [Locale('fa'), Locale('en')],
  localizationsDelegates: GlobalMaterialLocalizations.delegates,
  home: const HomeScreen(),
)
```

{{% /ltr %}}

هر دو نسخه توی یه تست ویجت روی 3.50.1 پاس شدن، با یه پدینگ `EdgeInsetsDirectional` روی صفحه و بدون هیچ assertion.

توی 3.50 فریم‌ورک ترتیب `WidgetSpan` داخل متن راست‌به‌چپ و دستگیره‌های انتخاب رو هم وقتی اسکریپت‌های LTR و RTL قاطی می‌شن درست کرد. جزئیاتش توی [تازه‌های Flutter 3.50](/blog/flutter-3-50-0/) هست — همون ریلیزی که `material.dart` رو هم deprecated کرد، اگه به هر حال دارید آپگرید می‌کنید.

من اپ‌های فلاتر رو از همون صفحه‌ی اول با layout راست‌به‌چپ می‌سازم، و می‌تونم اپ‌های موجودی که فقط نصفه در RTL کار می‌کنن رو درست کنم. اگه یکی دارید، [یه بریف بفرستید](/hire/).
