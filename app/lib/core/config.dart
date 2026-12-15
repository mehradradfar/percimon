import '../data/seed.dart';

/// App-wide settings. When the backend is connected these come from the CMS (Settings).
abstract final class Config {
  /// Purchases over this need a one-time identity check (EUR).
  static const kycLimit = Seed.kycLimit;

  /// Until a verification partner is chosen, the app shows a stand-in partner page.
  /// Set to false to open [kycUrl] in the in-app browser instead.
  static const demoKyc = bool.fromEnvironment('PERSIMON_DEMO_KYC', defaultValue: true);
  static const kycUrl = String.fromEnvironment('PERSIMON_KYC_URL', defaultValue: 'https://verify.persimon.co/start');
}
