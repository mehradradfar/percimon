import 'dart:async';
import 'dart:ui' show ImageFilter;

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';

import '../core/theme.dart';
import 'motion.dart';

/// Opens [builder] as an iOS sheet over everything (tab bar included): the page
/// behind scales back, and the sheet drags down to close.
Future<R?> showSheet<R>(BuildContext context, Widget Function(BuildContext context, ScrollController scroll) builder) {
  HapticFeedback.lightImpact();
  return Navigator.of(context, rootNavigator: true).push<R>(
    CupertinoSheetRoute<R>(scrollableBuilder: builder, showDragHandle: true),
  );
}

/// Inside a sheet: a header (Cancel · Title · Done), scrolling content and a pinned bottom action.
class SheetScaffold extends StatelessWidget {
  const SheetScaffold({super.key, required this.scroll, this.title, this.leading, this.trailing, required this.children, this.bottom, this.padding = EdgeInsets.zero});
  final ScrollController scroll;
  final String? title;
  final Widget? leading, trailing, bottom;
  final List<Widget> children;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    final pad = MediaQuery.paddingOf(context).bottom;
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Column(children: [
        SizedBox(
          height: 60,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 0),
            child: Row(children: [
              SizedBox(width: 90, child: Align(alignment: Alignment.centerLeft, child: leading ?? const SizedBox())),
              Expanded(child: Center(child: Text(title ?? '', style: T.headline, maxLines: 1, overflow: TextOverflow.ellipsis))),
              SizedBox(width: 90, child: Align(alignment: Alignment.centerRight, child: trailing ?? const SizedBox())),
            ]),
          ),
        ),
        Expanded(
          child: ListView(controller: scroll, padding: padding.copyWith(bottom: padding.bottom + 24), children: children),
        ),
        if (bottom != null) Padding(padding: EdgeInsets.fromLTRB(20, 8, 20, 12 + pad), child: bottom),
      ]),
    );
  }
}

/// Text button for sheet headers: "Cancel", "Done", "Send".
class HeaderButton extends StatelessWidget {
  const HeaderButton(this.label, {super.key, this.onTap, this.bold = false});
  final String label;
  final VoidCallback? onTap;
  final bool bold;
  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        scale: 0.92,
        child: Container(
          height: 34,
          padding: const EdgeInsets.symmetric(horizontal: 14),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(17), border: Border.all(color: P.line)),
          alignment: Alignment.center,
          child: Text(label, style: T.body.copyWith(color: onTap == null ? P.ink3 : (bold ? P.tint : P.ink), fontWeight: bold ? FontWeight.w600 : FontWeight.w400)),
        ),
      );
}

/// iOS action sheet for picking one value (sizes, dates, budget).
Future<String?> pickOne(BuildContext context, {required String title, required List<String> options, String? selected}) {
  return showCupertinoModalPopup<String>(
    context: context,
    builder: (context) => CupertinoActionSheet(
      title: Text(title, style: T.footnote),
      actions: [
        for (final o in options)
          CupertinoActionSheetAction(
            onPressed: () => Navigator.pop(context, o),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              Text(o, style: T.body.copyWith(color: P.tint, fontSize: 19)),
              if (o == selected) const Padding(padding: EdgeInsets.only(left: 8), child: Icon(CupertinoIcons.checkmark_alt, size: 18, color: P.tint)),
            ]),
          ),
      ],
      cancelButton: CupertinoActionSheetAction(onPressed: () => Navigator.pop(context), isDefaultAction: true, child: Text('Cancel', style: T.body.copyWith(color: P.tint, fontWeight: FontWeight.w600, fontSize: 19))),
    ),
  );
}

/// Confirm with an action sheet; resolves true when the action is chosen.
Future<bool> confirmAction(BuildContext context, {required String title, String? message, required String action, bool destructive = false}) async {
  final ok = await showCupertinoModalPopup<bool>(
    context: context,
    builder: (context) => CupertinoActionSheet(
      title: Text(title, style: T.footnote.copyWith(fontWeight: FontWeight.w600)),
      message: message == null ? null : Text(message, style: T.footnote),
      actions: [CupertinoActionSheetAction(isDestructiveAction: destructive, onPressed: () => Navigator.pop(context, true), child: Text(action, style: T.body.copyWith(fontSize: 19, color: destructive ? P.red : P.tint)))],
      cancelButton: CupertinoActionSheetAction(isDefaultAction: true, onPressed: () => Navigator.pop(context, false), child: Text('Cancel', style: T.body.copyWith(fontSize: 19, color: P.tint, fontWeight: FontWeight.w600))),
    ),
  );
  return ok ?? false;
}

Future<void> alert(BuildContext context, {required String title, required String message, String ok = 'OK'}) => showCupertinoDialog<void>(
      context: context,
      builder: (context) => CupertinoAlertDialog(
        title: Text(title),
        content: Text(message),
        actions: [CupertinoDialogAction(isDefaultAction: true, onPressed: () => Navigator.pop(context), child: Text(ok, style: const TextStyle(color: P.tint)))],
      ),
    );

/// A centred progress card that turns into a check: for joining, paying, saving.
Future<void> hud(BuildContext context, {required Future<void> Function() task, String? done}) async {
  final state = ValueNotifier<bool>(false);
  unawaited(showGeneralDialog<void>(
    context: context,
    useRootNavigator: true,
    barrierDismissible: false,
    barrierColor: const Color(0x14000000),
    transitionDuration: M.quick,
    pageBuilder: (_, _, _) => Center(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(22),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 30, sigmaY: 30),
          child: Container(
            width: 150,
            height: 150,
            color: const Color(0xE6FFFFFF),
            child: ValueListenableBuilder<bool>(
              valueListenable: state,
              builder: (_, ok, _) => Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                AnimatedSwitcher(
                  duration: M.base,
                  transitionBuilder: (c, a) => ScaleTransition(scale: CurvedAnimation(parent: a, curve: M.overshoot), child: c),
                  child: ok ? const Icon(CupertinoIcons.checkmark_alt, key: ValueKey(1), size: 54, color: P.tint) : const CupertinoActivityIndicator(key: ValueKey(0), radius: 16),
                ),
                if (ok && done != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(done, style: T.subhead.copyWith(fontWeight: FontWeight.w600))),
              ]),
            ),
          ),
        ),
      ),
    ),
    transitionBuilder: (_, a, _, child) => FadeTransition(opacity: a, child: ScaleTransition(scale: Tween(begin: 0.9, end: 1.0).animate(a), child: child)),
  ));
  await task();
  state.value = true;
  await HapticFeedback.mediumImpact();
  await Future<void>.delayed(const Duration(milliseconds: 900));
  if (context.mounted) Navigator.of(context, rootNavigator: true).pop();
}
