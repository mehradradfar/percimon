import 'package:flutter/services.dart';

import '../data/models.dart';

/// Switches the Home Screen icon (iOS alternate icons, Android activity aliases).
/// Native side: ios/Runner/AppDelegate.swift and android/.../MainActivity.kt.
abstract final class AppIconService {
  static const _channel = MethodChannel('persimon/app_icon');

  static Future<void> set(AppIcon icon) async {
    try {
      await _channel.invokeMethod<void>('set', {'name': icon.nativeName});
    } on MissingPluginException {
      // web and tests: nothing to switch
    } on PlatformException {
      // the system can refuse (e.g. while the app is in the background)
    }
  }
}
