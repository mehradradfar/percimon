import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';

/// Persimon colour tokens: the same values as the prototype (v2.3) and the CMS.
abstract final class P {
  static const tint = Color(0xFF89341C);
  static const tint2 = Color(0xFFE4572E);
  static const tintDeep = Color(0xFF6E2914);
  static const wash = Color(0xFFFBF4F1);
  static const gold = Color(0xFF9A7637);
  static const champagne = Color(0xFFE8D3A8);

  static const ink = Color(0xFF1C1C1E);
  static const ink2 = Color(0x993C3C43); // secondary label
  static const ink3 = Color(0x4D3C3C43); // tertiary label
  static const line = Color(0x1F3C3C43); // hairline
  static const lineStrong = Color(0x383C3C43);
  static const bg = Color(0xFFFFFFFF);
  static const fill = Color(0xFFF2F2F7); // only for controls like the switch track

  static const green = Color(0xFF2E7D4F);
  static const orange = Color(0xFFB45F06);
  static const red = Color(0xFFC0392B);
}

/// Inter with iOS sizes. Tracking tightens as size grows, like SF Pro.
abstract final class T {
  static const _f = 'Inter';
  static TextStyle _s(double size, FontWeight w, double height, double tracking, [Color color = P.ink]) =>
      TextStyle(fontFamily: _f, fontSize: size, fontWeight: w, height: height / size, letterSpacing: tracking, color: color);

  static final largeTitle = _s(34, FontWeight.w700, 41, -1.0);
  static final title1 = _s(28, FontWeight.w700, 34, -0.7);
  static final title2 = _s(22, FontWeight.w700, 28, -0.45);
  static final title3 = _s(20, FontWeight.w600, 25, -0.4);
  static final headline = _s(17, FontWeight.w600, 22, -0.35);
  static final body = _s(17, FontWeight.w400, 23, -0.3);
  static final callout = _s(16, FontWeight.w400, 21, -0.25);
  static final subhead = _s(15, FontWeight.w400, 20, -0.2);
  static final footnote = _s(13, FontWeight.w400, 18, -0.05, P.ink2);
  static final caption = _s(12, FontWeight.w400, 16, 0, P.ink2);
  static final eyebrow = _s(11, FontWeight.w600, 13, 1.1, P.gold);
  static final price = _s(30, FontWeight.w700, 34, -0.8);
}

/// Motion tokens. Springs for anything the finger touches, the iOS curve for the rest.
abstract final class M {
  static const quick = Duration(milliseconds: 180);
  static const base = Duration(milliseconds: 340);
  static const slow = Duration(milliseconds: 560);
  static const ios = Cubic(0.32, 0.72, 0, 1);
  static const overshoot = Cubic(0.34, 1.36, 0.64, 1);
  static final spring = SpringDescription.withDurationAndBounce(duration: const Duration(milliseconds: 420), bounce: 0.22);
  static final softSpring = SpringDescription.withDurationAndBounce(duration: const Duration(milliseconds: 520), bounce: 0.08);

  /// Respects Reduce Motion: animations collapse to instant changes.
  static bool reduced(BuildContext context) => MediaQuery.maybeDisableAnimationsOf(context) ?? false;
  static Duration d(BuildContext context, Duration d) => reduced(context) ? Duration.zero : d;
}

abstract final class R {
  static const card = 16.0;
  static const tile = 12.0;
  static const sheet = 38.0;
}

final persimonTheme = CupertinoThemeData(
  brightness: Brightness.light,
  primaryColor: P.tint,
  primaryContrastingColor: P.bg,
  scaffoldBackgroundColor: P.bg,
  barBackgroundColor: const Color(0xCCFFFFFF),
  textTheme: CupertinoTextThemeData(
    primaryColor: P.tint,
    textStyle: T.body,
    actionTextStyle: T.body.copyWith(color: P.tint),
    navTitleTextStyle: T.headline,
    navLargeTitleTextStyle: T.largeTitle,
    navActionTextStyle: T.body.copyWith(color: P.tint),
    tabLabelTextStyle: T.caption.copyWith(fontSize: 10, fontWeight: FontWeight.w500),
  ),
);

/// Android paints a frosted strip behind its navigation bar unless the app says
/// not to. Persimon runs edge to edge: the page shows under the system bar.
abstract final class SystemBars {
  static const clear = SystemUiOverlayStyle(
    statusBarColor: Color(0x00000000),
    systemStatusBarContrastEnforced: false,
    systemNavigationBarColor: Color(0x00000000),
    systemNavigationBarDividerColor: Color(0x00000000),
    systemNavigationBarContrastEnforced: false,
  );

  /// Light pages: dark navigation buttons and gesture handle.
  static final light = clear.copyWith(systemNavigationBarIconBrightness: Brightness.dark);

  /// Over a dark photo (welcome): light navigation buttons and gesture handle.
  static final onPhoto = clear.copyWith(systemNavigationBarIconBrightness: Brightness.light);
}
