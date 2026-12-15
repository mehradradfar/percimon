import 'dart:math' as math;

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/physics.dart';
import 'package:flutter/services.dart';

import '../core/theme.dart';

/// Anything tappable: shrinks under the finger on a spring, springs back on release,
/// with a light haptic. The feel of a native iOS control.
class Pressable extends StatefulWidget {
  const Pressable({super.key, required this.child, this.onTap, this.scale = 0.965, this.haptic = true, this.semantics});
  final Widget child;
  final VoidCallback? onTap;
  final double scale;
  final bool haptic;
  final String? semantics;

  @override
  State<Pressable> createState() => _PressableState();
}

class _PressableState extends State<Pressable> with SingleTickerProviderStateMixin {
  late final _c = AnimationController.unbounded(vsync: this, value: 1);

  void _to(double v) {
    if (M.reduced(context)) {
      _c.value = 1;
      return;
    }
    _c.animateWith(SpringSimulation(M.spring, _c.value, v, _c.velocity));
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onTap != null;
    return Semantics(
      button: true,
      enabled: enabled,
      label: widget.semantics,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: enabled ? (_) => _to(widget.scale) : null,
        onTapCancel: enabled ? () => _to(1) : null,
        onTapUp: enabled ? (_) => _to(1) : null,
        onTap: enabled
            ? () {
                if (widget.haptic) HapticFeedback.selectionClick();
                widget.onTap!();
              }
            : null,
        child: AnimatedBuilder(
          animation: _c,
          builder: (_, child) => Transform.scale(scale: _c.value, child: child),
          child: widget.child,
        ),
      ),
    );
  }
}

/// Fades and lifts its child into place, after [delay]. Stagger lists by index.
class Reveal extends StatefulWidget {
  const Reveal({super.key, required this.child, this.delay = Duration.zero, this.offset = 14, this.duration = const Duration(milliseconds: 520)});
  final Widget child;
  final Duration delay, duration;
  final double offset;

  /// A staggered delay for item [i] in a list.
  static Duration step(int i, {int ms = 45, int max = 10}) => Duration(milliseconds: math.min(i, max) * ms);

  @override
  State<Reveal> createState() => _RevealState();
}

class _RevealState extends State<Reveal> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: widget.duration);
  late final _a = CurvedAnimation(parent: _c, curve: M.ios);

  @override
  void initState() {
    super.initState();
    Future.delayed(widget.delay, () {
      if (mounted) _c.forward();
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (M.reduced(context)) _c.value = 1;
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: _a,
        builder: (_, child) => Opacity(
          opacity: _a.value,
          child: Transform.translate(offset: Offset(0, widget.offset * (1 - _a.value)), child: child),
        ),
        child: widget.child,
      );
}

/// A soft band of light that sweeps across metal surfaces (plan cards, the tier badge).
class Sheen extends StatefulWidget {
  const Sheen({super.key, required this.child, this.period = const Duration(milliseconds: 5200), this.opacity = 0.32});
  final Widget child;
  final Duration period;
  final double opacity;

  @override
  State<Sheen> createState() => _SheenState();
}

class _SheenState extends State<Sheen> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: widget.period)..repeat();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (M.reduced(context)) return widget.child;
    return AnimatedBuilder(
      animation: _c,
      builder: (_, child) {
        // the sweep takes the first 40% of the period, then rests
        final t = (_c.value / 0.4).clamp(0.0, 1.0);
        final x = -1.6 + 3.2 * Curves.easeInOut.transform(t);
        return ShaderMask(
          blendMode: BlendMode.srcATop,
          shaderCallback: (r) => LinearGradient(
            begin: Alignment(x - 0.5, -1),
            end: Alignment(x + 0.5, 1),
            colors: [const Color(0x00FFFFFF), Color.fromRGBO(255, 255, 255, widget.opacity), const Color(0x00FFFFFF)],
            stops: const [0.35, 0.5, 0.65],
          ).createShader(r),
          child: child,
        );
      },
      child: widget.child,
    );
  }
}

/// Tilts its child toward the finger, with a glint, like a card held in the hand.
class Tilt extends StatefulWidget {
  const Tilt({super.key, required this.child, this.max = 0.12});
  final Widget child;
  final double max;

  @override
  State<Tilt> createState() => _TiltState();
}

class _TiltState extends State<Tilt> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: M.base);
  Offset _p = Offset.zero, _from = Offset.zero;

  void _move(Offset local, Size size) {
    if (M.reduced(context)) return;
    setState(() => _p = Offset((local.dx / size.width - 0.5) * 2, (local.dy / size.height - 0.5) * 2));
  }

  void _release() {
    _from = _p;
    _c.forward(from: 0);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, box) => GestureDetector(
          onPanDown: (d) => _move(d.localPosition, box.biggest),
          onPanUpdate: (d) => _move(d.localPosition, box.biggest),
          onPanEnd: (_) => _release(),
          onPanCancel: _release,
          child: AnimatedBuilder(
            animation: _c,
            builder: (_, child) {
              final p = _c.isAnimating ? Offset.lerp(_from, Offset.zero, M.overshoot.transform(_c.value))! : (_c.isCompleted ? Offset.zero : _p);
              return Transform(
                alignment: Alignment.center,
                transform: Matrix4.identity()
                  ..setEntry(3, 2, 0.0012)
                  ..rotateX(-p.dy * widget.max)
                  ..rotateY(p.dx * widget.max),
                child: child,
              );
            },
            child: widget.child,
          ),
        ),
      );
}

/// Shakes horizontally when [trigger] changes: a wrong code, a locked item.
class Shake extends StatefulWidget {
  const Shake({super.key, required this.trigger, required this.child});
  final int trigger;
  final Widget child;

  @override
  State<Shake> createState() => _ShakeState();
}

class _ShakeState extends State<Shake> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 420));

  @override
  void didUpdateWidget(Shake old) {
    super.didUpdateWidget(old);
    if (old.trigger != widget.trigger) {
      HapticFeedback.heavyImpact();
      _c.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: _c,
        builder: (_, child) => Transform.translate(offset: Offset(math.sin(_c.value * math.pi * 6) * 9 * (1 - _c.value), 0), child: child),
        child: widget.child,
      );
}

/// Numbers that roll when they change (counts, stepper values, prices).
class RollingText extends StatelessWidget {
  const RollingText(this.text, {super.key, required this.style});
  final String text;
  final TextStyle style;

  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
        duration: M.d(context, M.base),
        switchInCurve: M.ios,
        switchOutCurve: Curves.easeIn,
        transitionBuilder: (child, a) => ClipRect(
          child: SlideTransition(
            position: Tween(begin: const Offset(0, 0.6), end: Offset.zero).animate(a),
            child: FadeTransition(opacity: a, child: child),
          ),
        ),
        child: Text(text, key: ValueKey(text), style: style.copyWith(fontFeatures: const [FontFeature.tabularFigures()])),
      );
}

/// Three dots that rise in turn: someone is typing.
class TypingDots extends StatefulWidget {
  const TypingDots({super.key});
  @override
  State<TypingDots> createState() => _TypingDotsState();
}

class _TypingDotsState extends State<TypingDots> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100))..repeat();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: _c,
        builder: (_, _) => Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (var i = 0; i < 3; i++)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2.5),
                child: Transform.translate(
                  offset: Offset(0, -3 * math.max(0, math.sin((_c.value * 2 * math.pi) - i * 0.9))),
                  child: Container(width: 7, height: 7, decoration: const BoxDecoration(color: P.ink3, shape: BoxShape.circle)),
                ),
              ),
          ],
        ),
      );
}
