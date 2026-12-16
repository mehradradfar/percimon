import 'dart:ui' show ImageFilter;

import 'package:cupertino_ui/cupertino_ui.dart';

import '../core/theme.dart';
import '../data/models.dart';
import 'motion.dart';

enum BtnStyle { filled, tinted, outline, dark }

enum BtnState { idle, busy, done }

/// The Persimon button. Busy and done states morph in place: label → spinner → check.
class PButton extends StatelessWidget {
  const PButton(this.label, {super.key, this.onTap, this.style = BtnStyle.filled, this.icon, this.state = BtnState.idle, this.small = false, this.expand = true});
  final String label;
  final VoidCallback? onTap;
  final BtnStyle style;
  final IconData? icon;
  final BtnState state;
  final bool small, expand;

  @override
  Widget build(BuildContext context) {
    final (bg, fg) = switch (style) {
      BtnStyle.filled => (P.tint, P.bg),
      BtnStyle.dark => (P.ink, P.bg),
      BtnStyle.tinted => (P.wash, P.tint),
      BtnStyle.outline => (const Color(0x00FFFFFF), P.tint),
    };
    final h = small ? 36.0 : 52.0;
    final content = switch (state) {
      BtnState.busy => CupertinoActivityIndicator(key: const ValueKey('busy'), color: fg, radius: 10),
      BtnState.done => Icon(CupertinoIcons.checkmark_alt, key: const ValueKey('done'), color: fg, size: 24),
      BtnState.idle => Row(
          key: const ValueKey('idle'),
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[Icon(icon, size: small ? 16 : 19, color: fg), const SizedBox(width: 7)],
            Flexible(child: Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: (small ? T.subhead : T.headline).copyWith(color: fg, fontWeight: FontWeight.w600))),
          ],
        ),
    };
    return Pressable(
      onTap: state == BtnState.idle ? onTap : null,
      semantics: label,
      child: AnimatedOpacity(
        duration: M.quick,
        opacity: onTap == null && state == BtnState.idle ? 0.4 : 1,
        child: LayoutBuilder(builder: (context, box) {
          // full width while idle; shrinks to a circle while busy or done
          final full = expand && box.maxWidth.isFinite ? box.maxWidth : null;
          return Align(
            child: AnimatedContainer(
          duration: M.d(context, M.base),
          curve: M.ios,
          height: h,
          width: state == BtnState.idle ? full : h,
          padding: EdgeInsets.symmetric(horizontal: state == BtnState.idle ? (small ? 16 : 22) : 0),
          decoration: BoxDecoration(
            color: state == BtnState.done ? P.green : bg,
            borderRadius: BorderRadius.circular(h / 2),
            border: style == BtnStyle.outline ? Border.all(color: P.tint.withValues(alpha: 0.35)) : null,
          ),
          alignment: Alignment.center,
          child: AnimatedSwitcher(duration: M.d(context, M.quick), child: content),
            ),
          );
        }),
      ),
    );
  }
}

/// A round, frosted button for navigation over photos and toolbars (iOS 26 glass).
class GlassButton extends StatelessWidget {
  const GlassButton(this.icon, {super.key, required this.onTap, this.label, this.dark = false, this.active = false, this.size = 40});
  final IconData icon;
  final VoidCallback onTap;
  final String? label;
  final bool dark, active;
  final double size;

  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        scale: 0.9,
        semantics: label,
        child: ClipOval(
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
            child: Container(
              width: size,
              height: size,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: dark ? const Color(0x47000000) : const Color(0xB8FFFFFF),
                border: Border.all(color: dark ? const Color(0x40FFFFFF) : P.lineStrong, width: dark ? 0.6 : 0.8),
              ),
              child: AnimatedSwitcher(
                duration: M.quick,
                transitionBuilder: (c, a) => ScaleTransition(scale: CurvedAnimation(parent: a, curve: M.overshoot), child: c),
                child: Icon(icon, key: ValueKey('$icon$active'), size: size * 0.48, color: active ? P.tint2 : (dark ? P.bg : P.ink)),
              ),
            ),
          ),
        ),
      );
}

/// Outlined pill; filled with the tint when selected.
class PChip extends StatelessWidget {
  const PChip(this.label, {super.key, this.selected = false, this.onTap, this.icon});
  final String label;
  final bool selected;
  final VoidCallback? onTap;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        scale: 0.94,
        child: AnimatedContainer(
          duration: M.d(context, M.base),
          curve: M.ios,
          height: 34,
          padding: const EdgeInsets.symmetric(horizontal: 14),
          decoration: BoxDecoration(
            color: selected ? P.tint : const Color(0x00FFFFFF),
            borderRadius: BorderRadius.circular(17),
            border: Border.all(color: selected ? P.tint : P.lineStrong),
          ),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            AnimatedSize(
              duration: M.d(context, M.base),
              curve: M.ios,
              child: selected || icon != null
                  ? Padding(padding: const EdgeInsets.only(right: 5), child: Icon(selected ? CupertinoIcons.checkmark_alt : icon, size: 15, color: selected ? P.bg : P.ink2))
                  : const SizedBox.shrink(),
            ),
            Text(label, style: T.subhead.copyWith(color: selected ? P.bg : P.ink, fontWeight: FontWeight.w500)),
          ]),
        ),
      );
}

/// Segmented control: outline track, the selected segment slides on a spring.
class Segmented<V> extends StatelessWidget {
  const Segmented({super.key, required this.value, required this.options, required this.onChanged});
  final V value;
  final List<(V, String)> options;
  final ValueChanged<V> onChanged;

  @override
  Widget build(BuildContext context) {
    final i = options.indexWhere((o) => o.$1 == value);
    return Container(
      height: 36,
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), border: Border.all(color: P.line)),
      child: LayoutBuilder(builder: (context, box) {
        final w = box.maxWidth / options.length;
        return Stack(children: [
          AnimatedPositioned(
            duration: M.d(context, M.base),
            curve: M.overshoot,
            left: w * i,
            width: w,
            top: 0,
            bottom: 0,
            child: Container(decoration: BoxDecoration(color: P.tint, borderRadius: BorderRadius.circular(15))),
          ),
          Row(children: [
            for (final (v, label) in options)
              Expanded(
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () => onChanged(v),
                  child: Center(
                    child: AnimatedDefaultTextStyle(
                      duration: M.quick,
                      style: T.subhead.copyWith(fontWeight: FontWeight.w600, color: v == value ? P.bg : P.ink),
                      child: Text(label),
                    ),
                  ),
                ),
              ),
          ]),
        ]);
      }),
    );
  }
}

class SectionHeader extends StatelessWidget {
  const SectionHeader(this.title, {super.key, this.action, this.onAction, this.trailing, this.sub});
  final String title;
  final String? action, sub;
  final VoidCallback? onAction;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 30, 20, 10),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Expanded(child: Text(title, style: T.title3.copyWith(fontWeight: FontWeight.w700))),
            ?trailing,
            if (action != null) CupertinoButton(padding: EdgeInsets.zero, minimumSize: const Size(0, 28), onPressed: onAction, child: Text(action!, style: T.subhead.copyWith(color: P.tint))),
          ]),
          if (sub != null) Padding(padding: const EdgeInsets.only(top: 3), child: Text(sub!, style: T.footnote)),
        ]),
      );
}

/// A settings group without boxes or lines: space separates the groups.
class Group extends StatelessWidget {
  const Group({super.key, this.header, this.footer, required this.children});
  final String? header, footer;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 30),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          if (header != null) Padding(padding: const EdgeInsets.fromLTRB(20, 0, 20, 6), child: Text(header!.toUpperCase(), style: T.caption.copyWith(letterSpacing: 0.6, fontWeight: FontWeight.w500))),
          ...children,
          if (footer != null) Padding(padding: const EdgeInsets.fromLTRB(20, 6, 20, 0), child: Text(footer!, style: T.footnote)),
        ]),
      );
}

class PRow extends StatelessWidget {
  const PRow(this.label, {super.key, this.icon, this.value, this.sub, this.trailing, this.onTap, this.chevron = false, this.danger = false, this.action = false, this.leading, this.valueColor});
  final String label;
  final IconData? icon;
  final String? value, sub;
  final Widget? trailing, leading;
  final VoidCallback? onTap;
  final bool chevron, danger, action;
  final Color? valueColor;

  @override
  Widget build(BuildContext context) {
    final color = danger ? P.red : (action ? P.tint : P.ink);
    final row = Container(
      constraints: const BoxConstraints(minHeight: 50),
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 9),
      child: Row(children: [
        if (leading != null) ...[leading!, const SizedBox(width: 14)],
        if (icon != null) ...[Icon(icon, size: 21, color: danger ? P.red : P.tint), const SizedBox(width: 14)],
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            Text(label, style: T.body.copyWith(color: color)),
            if (sub != null) Padding(padding: const EdgeInsets.only(top: 1), child: Text(sub!, style: T.footnote)),
          ]),
        ),
        if (value != null) Padding(padding: const EdgeInsets.only(left: 12), child: Text(value!, style: T.body.copyWith(color: valueColor ?? P.ink2))),
        ?trailing,
        if (chevron) const Padding(padding: EdgeInsets.only(left: 8), child: Icon(CupertinoIcons.chevron_forward, size: 16, color: P.ink3)),
      ]),
    );
    return onTap == null ? row : Pressable(onTap: onTap, scale: 0.985, child: row);
  }
}

class PSwitch extends StatelessWidget {
  const PSwitch({super.key, required this.value, required this.onChanged});
  final bool value;
  final ValueChanged<bool> onChanged;
  @override
  Widget build(BuildContext context) => CupertinoSwitch(value: value, onChanged: onChanged, activeTrackColor: P.tint);
}

class SearchPill extends StatelessWidget {
  const SearchPill({super.key, this.onTap, this.controller, this.autofocus = false, this.onChanged, this.placeholder = 'Watches, stays, chefs'});
  final VoidCallback? onTap;
  final TextEditingController? controller;
  final bool autofocus;
  final ValueChanged<String>? onChanged;
  final String placeholder;

  @override
  Widget build(BuildContext context) {
    final deco = BoxDecoration(borderRadius: BorderRadius.circular(19), border: Border.all(color: P.lineStrong));
    if (onTap != null) {
      return Pressable(
        onTap: onTap,
        scale: 0.98,
        child: Container(
          height: 38,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          decoration: deco,
          child: Row(children: [const Icon(CupertinoIcons.search, size: 18, color: P.ink2), const SizedBox(width: 7), Text(placeholder, style: T.body.copyWith(color: P.ink3))]),
        ),
      );
    }
    return CupertinoTextField(
      controller: controller,
      autofocus: autofocus,
      onChanged: onChanged,
      placeholder: placeholder,
      placeholderStyle: T.body.copyWith(color: P.ink3),
      style: T.body,
      cursorColor: P.tint,
      prefix: const Padding(padding: EdgeInsets.only(left: 12), child: Icon(CupertinoIcons.search, size: 18, color: P.ink2)),
      clearButtonMode: OverlayVisibilityMode.editing,
      padding: const EdgeInsets.fromLTRB(7, 8, 10, 8),
      decoration: deco,
    );
  }
}

/// − value + with the value rolling as it changes.
class QtyStepper extends StatelessWidget {
  const QtyStepper({super.key, required this.value, required this.onChanged, this.min = 1, this.max = 30});
  final int value, min, max;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    Widget b(IconData i, int v, bool on) => Pressable(
          onTap: on ? () => onChanged(v) : null,
          scale: 0.85,
          child: SizedBox(width: 36, height: 32, child: Icon(i, size: 17, color: on ? P.tint : P.ink3)),
        );
    return Container(
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), border: Border.all(color: P.lineStrong)),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        b(CupertinoIcons.minus, value - 1, value > min),
        SizedBox(width: 30, child: Center(child: RollingText('$value', style: T.headline))),
        b(CupertinoIcons.plus, value + 1, value < max),
      ]),
    );
  }
}

/// "◆ GOLD MEMBER · TUESDAY 15 DECEMBER": the plan, always in view at the top of the main tabs.
class TierEyebrow extends StatelessWidget {
  const TierEyebrow({super.key, required this.plan, this.date});
  final Plan? plan;
  final String? date;

  @override
  Widget build(BuildContext context) {
    final style = T.eyebrow.copyWith(color: P.ink2);
    return AnimatedSwitcher(
      duration: M.d(context, M.slow),
      child: Text.rich(
        key: ValueKey(plan),
        TextSpan(children: [
          if (plan != null) TextSpan(text: '◆ ${plan!.label.toUpperCase()} MEMBER', style: T.eyebrow),
          if (plan != null && date != null) TextSpan(text: '  ·  ', style: style),
          if (date != null) TextSpan(text: date!.toUpperCase(), style: style),
        ]),
      ),
    );
  }
}

class Tag extends StatelessWidget {
  const Tag(this.label, {super.key, this.strong = false, this.color});
  final String label;
  final bool strong;
  final Color? color;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
        decoration: BoxDecoration(
          color: strong ? (color ?? P.tint) : null,
          borderRadius: BorderRadius.circular(8),
          border: strong ? null : Border.all(color: P.lineStrong),
        ),
        child: Text(label, style: T.caption.copyWith(fontWeight: FontWeight.w600, color: strong ? P.bg : P.ink)),
      );
}

Color toneColor(Tone t) => switch (t) { Tone.tint => P.tint, Tone.orange => P.orange, Tone.green => P.green, Tone.muted => P.ink2 };

/// A coloured dot and label: how a request is doing.
class StatusLine extends StatelessWidget {
  const StatusLine(this.label, this.tone, {super.key, this.big = false});
  final String label;
  final Tone tone;
  final bool big;
  @override
  Widget build(BuildContext context) => Row(mainAxisSize: MainAxisSize.min, children: [
        Container(width: 7, height: 7, decoration: BoxDecoration(color: toneColor(tone), shape: BoxShape.circle)),
        const SizedBox(width: 6),
        Text(label, style: (big ? T.headline : T.footnote).copyWith(color: toneColor(tone), fontWeight: FontWeight.w600)),
      ]);
}

/// Requested → Quoted → Paid → Delivered, with the fill animating to the current step.
class ProgressTrack extends StatelessWidget {
  const ProgressTrack({super.key, required this.step, required this.tone});
  final Stage step;
  final Tone tone;
  static const labels = ['Requested', 'Quoted', 'Paid', 'Delivered'];

  @override
  Widget build(BuildContext context) {
    final c = toneColor(tone);
    return TweenAnimationBuilder<double>(
      tween: Tween(end: step.index / 3),
      duration: M.d(context, const Duration(milliseconds: 900)),
      curve: M.ios,
      builder: (context, t, _) => Column(children: [
        SizedBox(
          height: 14,
          child: LayoutBuilder(builder: (context, box) {
            final w = box.maxWidth - 12;
            return Stack(alignment: Alignment.centerLeft, children: [
              Positioned(left: 6, right: 6, child: Container(height: 3, decoration: BoxDecoration(color: P.line, borderRadius: BorderRadius.circular(2)))),
              Positioned(left: 6, width: w * t, child: Container(height: 3, decoration: BoxDecoration(color: c, borderRadius: BorderRadius.circular(2)))),
              for (var i = 0; i < 4; i++)
                Positioned(
                  left: w * i / 3,
                  child: AnimatedContainer(
                    duration: M.base,
                    width: 12,
                    height: 12,
                    decoration: BoxDecoration(shape: BoxShape.circle, color: t + 0.001 >= i / 3 ? c : P.bg, border: Border.all(color: t + 0.001 >= i / 3 ? c : P.lineStrong, width: 1.5)),
                  ),
                ),
            ]);
          }),
        ),
        const SizedBox(height: 8),
        Row(children: [
          for (var i = 0; i < 4; i++)
            Expanded(
              child: Text(labels[i],
                  textAlign: i == 0 ? TextAlign.left : (i == 3 ? TextAlign.right : TextAlign.center),
                  style: T.caption.copyWith(color: i == step.index ? c : P.ink2, fontWeight: i == step.index ? FontWeight.w600 : FontWeight.w400)),
            ),
        ]),
      ]),
    );
  }
}

/// A photo from the catalog, optionally a Hero so it flies between screens.
class Photo extends StatelessWidget {
  const Photo(this.asset, {super.key, this.radius = R.tile, this.hero, this.aspect, this.width, this.height});
  final String asset;
  final double radius;
  final String? hero;
  final double? aspect, width, height;

  @override
  Widget build(BuildContext context) {
    Widget img = ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: Image.asset(asset, fit: BoxFit.cover, width: width, height: height, gaplessPlayback: true),
    );
    if (aspect != null) img = AspectRatio(aspectRatio: aspect!, child: img);
    if (hero == null) return img;
    return Hero(
      tag: hero!,
      flightShuttleBuilder: (_, a, _, _, _) => AnimatedBuilder(
        animation: a,
        builder: (_, _) => ClipRRect(borderRadius: BorderRadius.circular(radius * (1 - a.value)), child: Image.asset(asset, fit: BoxFit.cover)),
      ),
      child: img,
    );
  }
}

/// Frosted bottom bar with a price on the left and the main action on the right.
class ActionBar extends StatelessWidget {
  const ActionBar({super.key, required this.child, this.leading});
  final Widget child;
  final Widget? leading;

  @override
  Widget build(BuildContext context) {
    final pad = MediaQuery.paddingOf(context).bottom;
    return ClipRect(
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
        child: Container(
          color: const Color(0xDEFFFFFF),
          padding: EdgeInsets.fromLTRB(20, 12, 20, 12 + (pad > 0 ? pad - 8 : 8)),
          child: Row(children: [
            if (leading != null) ...[Expanded(child: leading!), const SizedBox(width: 16)],
            leading == null ? Expanded(child: child) : SizedBox(width: 168, child: child),
          ]),
        ),
      ),
    );
  }
}

class PriceLabel extends StatelessWidget {
  const PriceLabel({super.key, required this.caption, required this.value, this.valueColor});
  final String caption, value;
  final Color? valueColor;
  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Text(caption, style: T.footnote),
        Text(value, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.headline.copyWith(color: valueColor)),
      ]);
}
