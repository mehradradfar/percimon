import 'dart:ui' show ImageFilter;

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/theme.dart';
import '../features/ask.dart';
import '../state/state.dart';
import 'hex.dart';
import 'motion.dart';

/// The four tabs and the Ask button, floating over content as frosted glass.
class TabShell extends ConsumerWidget {
  const TabShell({super.key, required this.shell});
  final StatefulNavigationShell shell;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final pad = MediaQuery.paddingOf(context).bottom;
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Stack(children: [
        Positioned.fill(child: shell),
        Positioned(
          left: 16,
          right: 16,
          bottom: (pad > 0 ? pad - 10 : 0) + 12,
          child: Row(children: [
            Expanded(child: _TabBar(index: shell.currentIndex, onTap: (i) => shell.goBranch(i, initialLocation: i == shell.currentIndex))),
            const SizedBox(width: 10),
            Pressable(
              onTap: () => openAsk(context),
              scale: 0.88,
              semantics: 'New request',
              child: Container(
                width: 58,
                height: 58,
                decoration: const BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF9E3D21), P.tintDeep]),
                  boxShadow: [BoxShadow(color: Color(0x5589341C), blurRadius: 18, offset: Offset(0, 8))],
                ),
                child: const Icon(CupertinoIcons.plus, color: P.bg, size: 26),
              ),
            ),
          ]),
        ),
      ]),
    );
  }
}

class _TabBar extends ConsumerWidget {
  const _TabBar({required this.index, required this.onTap});
  final int index;
  final ValueChanged<int> onTap;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final unread = ref.watch(threadsProvider.select((t) => t.unread));
    final member = ref.watch(memberProvider);
    final items = [
      (CupertinoIcons.compass, 'Discover', 0),
      (CupertinoIcons.list_bullet, 'Requests', 0),
      (CupertinoIcons.chat_bubble_2, 'Messages', unread),
      (null, 'Profile', 0),
    ];
    return ClipRRect(
      borderRadius: BorderRadius.circular(29),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 28, sigmaY: 28),
        child: Container(
          height: 58,
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(
            color: const Color(0xC7FFFFFF),
            borderRadius: BorderRadius.circular(29),
            border: Border.all(color: const Color(0x14000000), width: 0.5),
          ),
          child: LayoutBuilder(builder: (context, box) {
            final w = box.maxWidth / items.length;
            return Stack(children: [
              // the selection lens slides between tabs with a little overshoot
              AnimatedPositioned(
                duration: M.d(context, const Duration(milliseconds: 460)),
                curve: M.overshoot,
                left: w * index,
                top: 0,
                bottom: 0,
                width: w,
                child: Container(decoration: BoxDecoration(color: P.tint.withValues(alpha: 0.09), borderRadius: BorderRadius.circular(25))),
              ),
              Row(children: [
                for (final (i, (icon, label, badge)) in items.indexed)
                  Expanded(
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () {
                        HapticFeedback.selectionClick();
                        onTap(i);
                      },
                      child: Semantics(
                        selected: i == index,
                        button: true,
                        label: label,
                        child: _TabItem(
                          selected: i == index,
                          label: label,
                          badge: badge,
                          icon: icon == null
                              ? HexAvatar(plan: member.plan, initials: member.initials, size: 24, selected: i == index)
                              : Icon(icon, size: 23, color: i == index ? P.tint : P.ink),
                        ),
                      ),
                    ),
                  ),
              ]),
            ]);
          }),
        ),
      ),
    );
  }
}

class _TabItem extends StatelessWidget {
  const _TabItem({required this.selected, required this.label, required this.icon, required this.badge});
  final bool selected;
  final String label;
  final Widget icon;
  final int badge;

  @override
  Widget build(BuildContext context) => AnimatedScale(
        scale: selected ? 1.0 : 0.94,
        duration: M.d(context, M.base),
        curve: M.overshoot,
        child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
          Stack(clipBehavior: Clip.none, children: [
            SizedBox(height: 26, child: Center(child: icon)),
            if (badge > 0)
              Positioned(
                right: -9,
                top: -3,
                child: TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0, end: 1),
                  duration: M.base,
                  curve: M.overshoot,
                  builder: (_, s, child) => Transform.scale(scale: s, child: child),
                  child: Container(
                    constraints: const BoxConstraints(minWidth: 17),
                    height: 17,
                    padding: const EdgeInsets.symmetric(horizontal: 5),
                    decoration: BoxDecoration(color: P.tint2, borderRadius: BorderRadius.circular(9), border: Border.all(color: P.bg, width: 1.5)),
                    alignment: Alignment.center,
                    child: Text('$badge', style: T.caption.copyWith(fontSize: 10, color: P.bg, fontWeight: FontWeight.w700)),
                  ),
                ),
              ),
          ]),
          const SizedBox(height: 2),
          Text(label, style: T.caption.copyWith(fontSize: 10, fontWeight: FontWeight.w600, color: selected ? P.tint : P.ink)),
        ]),
      );
}

/// Banners that drop from the top of the screen and fold back, like the Dynamic Island.
class IslandOverlay extends ConsumerWidget {
  const IslandOverlay({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final note = ref.watch(islandProvider);
    final top = MediaQuery.paddingOf(context).top;
    return Positioned(
      top: top > 20 ? 11 : 8,
      left: 0,
      right: 0,
      child: IgnorePointer(
        ignoring: note == null,
        child: Center(
          child: AnimatedSwitcher(
            duration: M.d(context, const Duration(milliseconds: 520)),
            reverseDuration: M.d(context, M.base),
            switchInCurve: M.overshoot,
            switchOutCurve: Curves.easeIn,
            transitionBuilder: (child, a) => FadeTransition(
              opacity: a,
              child: ScaleTransition(alignment: Alignment.topCenter, scale: Tween(begin: 0.35, end: 1.0).animate(a), child: child),
            ),
            child: note == null
                ? const SizedBox(key: ValueKey('none'))
                : GestureDetector(
                    key: ValueKey(note),
                    onTap: () => ref.read(islandProvider.notifier).hide(),
                    child: Container(
                      constraints: const BoxConstraints(maxWidth: 360),
                      margin: const EdgeInsets.symmetric(horizontal: 14),
                      padding: const EdgeInsets.fromLTRB(10, 10, 18, 10),
                      decoration: BoxDecoration(color: const Color(0xFF0B0B0C), borderRadius: BorderRadius.circular(30), boxShadow: const [BoxShadow(color: Color(0x33000000), blurRadius: 24, offset: Offset(0, 10))]),
                      child: Row(mainAxisSize: MainAxisSize.min, children: [
                        if (note.image != null)
                          ClipOval(child: Image.asset(note.image!, width: 36, height: 36, fit: BoxFit.cover))
                        else
                          Container(
                            width: 36,
                            height: 36,
                            decoration: BoxDecoration(shape: BoxShape.circle, color: note.success ? P.green : P.tint),
                            child: Icon(note.success ? CupertinoIcons.checkmark_alt : CupertinoIcons.bell_fill, color: P.bg, size: 19),
                          ),
                        const SizedBox(width: 11),
                        Flexible(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                            Text(note.text, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.subhead.copyWith(color: P.bg, fontWeight: FontWeight.w600)),
                            if (note.sub != null) Text(note.sub!, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.footnote.copyWith(color: const Color(0xB3FFFFFF))),
                          ]),
                        ),
                      ]),
                    ),
                  ),
          ),
        ),
      ),
    );
  }
}

/// Helpers so any screen can say something through the island.
extension IslandX on WidgetRef {
  void island(String text, {String? sub, String? image, bool success = false}) => read(islandProvider.notifier).show(IslandNote(text, sub: sub, image: image, success: success));
}

/// For go_router: every pushed screen slides like iOS and swipes back from the edge.
Page<void> iosPage(GoRouterState state, Widget child) => CupertinoPage<void>(key: state.pageKey, child: child);
