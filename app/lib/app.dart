import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'core/theme.dart';
import 'features/discover.dart';
import 'features/item.dart';
import 'features/messages.dart';
import 'features/onboarding.dart';
import 'features/profile.dart';
import 'features/requests.dart';
import 'state/state.dart';
import 'ui/shell.dart';

final _root = GlobalKey<NavigatorState>(debugLabel: 'root');

/// Routes. The four tabs keep their own stacks; detail screens open over the tab bar.
final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _root,
    initialLocation: '/splash',
    redirect: (context, state) {
      final signedIn = ref.read(sessionProvider) == Session.signedIn;
      const open = ['/splash', '/welcome', '/email', '/code', '/setup'];
      if (!signedIn && !open.contains(state.matchedLocation)) return '/welcome';
      return null;
    },
    routes: [
      GoRoute(path: '/splash', pageBuilder: (_, s) => NoTransitionPage(key: s.pageKey, child: const SplashScreen())),
      GoRoute(
        path: '/welcome',
        pageBuilder: (_, s) => CustomTransitionPage(key: s.pageKey, transitionDuration: M.slow, child: const WelcomeScreen(), transitionsBuilder: (_, a, _, c) => FadeTransition(opacity: a, child: c)),
      ),
      GoRoute(path: '/email', pageBuilder: (_, s) => iosPage(s, const EmailScreen())),
      GoRoute(path: '/code', pageBuilder: (_, s) => iosPage(s, const CodeScreen())),
      GoRoute(path: '/setup', pageBuilder: (_, s) => iosPage(s, const SetupScreen())),
      StatefulShellRoute.indexedStack(
        pageBuilder: (_, s, shell) => CustomTransitionPage(
          key: s.pageKey,
          transitionDuration: M.slow,
          child: TabShell(shell: shell),
          transitionsBuilder: (_, a, _, c) => FadeTransition(opacity: a, child: ScaleTransition(scale: Tween(begin: 1.04, end: 1.0).animate(CurvedAnimation(parent: a, curve: M.ios)), child: c)),
        ),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/discover', pageBuilder: (_, s) => iosPage(s, const DiscoverScreen()))]),
          StatefulShellBranch(routes: [GoRoute(path: '/requests', pageBuilder: (_, s) => iosPage(s, const RequestsScreen()))]),
          StatefulShellBranch(routes: [GoRoute(path: '/messages', pageBuilder: (_, s) => iosPage(s, const InboxScreen()))]),
          StatefulShellBranch(routes: [GoRoute(path: '/profile', pageBuilder: (_, s) => iosPage(s, const ProfileScreen()))]),
        ],
      ),
      GoRoute(parentNavigatorKey: _root, path: '/search', pageBuilder: (_, s) => iosPage(s, const SearchScreen())),
      GoRoute(parentNavigatorKey: _root, path: '/watches', pageBuilder: (_, s) => iosPage(s, const CategoryScreen())),
      GoRoute(parentNavigatorKey: _root, path: '/product/:id', pageBuilder: (_, s) => iosPage(s, ProductScreen(id: s.pathParameters['id']!, heroTag: s.extra as String?))),
      GoRoute(parentNavigatorKey: _root, path: '/service/:id', pageBuilder: (_, s) => iosPage(s, ServiceScreen(id: s.pathParameters['id']!, heroTag: s.extra as String?))),
      GoRoute(parentNavigatorKey: _root, path: '/event/:id', pageBuilder: (_, s) => iosPage(s, EventScreen(id: s.pathParameters['id']!, heroTag: s.extra as String?))),
      GoRoute(parentNavigatorKey: _root, path: '/request/:id', pageBuilder: (_, s) => iosPage(s, RequestScreen(id: s.pathParameters['id']!, heroTag: s.extra as String?))),
      GoRoute(parentNavigatorKey: _root, path: '/conversation/:id', pageBuilder: (_, s) => iosPage(s, ConversationScreen(id: s.pathParameters['id']!))),
      GoRoute(parentNavigatorKey: _root, path: '/wishlist', pageBuilder: (_, s) => iosPage(s, const WishlistScreen())),
      GoRoute(parentNavigatorKey: _root, path: '/preferences', pageBuilder: (_, s) => iosPage(s, const PreferencesScreen())),
    ],
  );
});

class PersimonApp extends ConsumerWidget {
  const PersimonApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => CupertinoApp.router(
        title: 'Persimon',
        debugShowCheckedModeBanner: false,
        theme: persimonTheme,
        routerConfig: ref.watch(routerProvider),
        builder: (context, child) => AnnotatedRegion<SystemUiOverlayStyle>(
          value: SystemBars.light,
          child: Stack(children: [?child, const IslandOverlay()]),
        ),
      );
}
