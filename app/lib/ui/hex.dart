import 'dart:math' as math;

import 'package:cupertino_ui/cupertino_ui.dart';

import '../core/theme.dart';
import '../data/models.dart';

/// The Persimon mark: seven hexagons, the centre one in the secondary colour.
class PersimonMark extends StatelessWidget {
  const PersimonMark({super.key, this.size = 40, this.c0 = P.tint2, this.c1 = P.tint, this.progress = 1});
  final double size;
  final Color c0, c1;

  /// 0 → 1 builds the mark hexagon by hexagon (used on the splash and the island).
  final double progress;

  @override
  Widget build(BuildContext context) => CustomPaint(size: Size(size, size * 0.915), painter: _MarkPainter(c0, c1, progress));
}

class _MarkPainter extends CustomPainter {
  _MarkPainter(this.c0, this.c1, this.t);
  final Color c0, c1;
  final double t;
  static const _centers = [Offset(0, 0), Offset(-38.1, -66), Offset(38.1, -66), Offset(76.2, 0), Offset(38.1, 66), Offset(-38.1, 66), Offset(-76.2, 0)];

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 236;
    canvas
      ..translate(size.width / 2, size.height / 2)
      ..scale(k);
    for (var i = 0; i < 7; i++) {
      final local = ((t * 8) - i).clamp(0.0, 1.0);
      if (local <= 0) continue;
      final s = Curves.easeOutBack.transform(local);
      canvas
        ..save()
        ..translate(_centers[i].dx, _centers[i].dy)
        ..scale(s);
      canvas.drawPath(hexagon(Offset.zero, 40), Paint()..color = (i == 0 ? c0 : c1).withValues(alpha: local));
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_MarkPainter old) => old.t != t || old.c0 != c0 || old.c1 != c1;
}

/// A pointy-top regular hexagon.
Path hexagon(Offset c, double r) {
  final p = Path();
  for (var k = 0; k < 6; k++) {
    final a = math.pi / 180 * (60 * k - 90);
    final pt = c + Offset(r * math.cos(a), r * math.sin(a));
    k == 0 ? p.moveTo(pt.dx, pt.dy) : p.lineTo(pt.dx, pt.dy);
  }
  return p..close();
}

/// The member's hexagon: filled with the plan's metal, outlined when there's no plan.
/// Used on the Profile tab, the account row and wherever the plan should show.
class HexAvatar extends StatelessWidget {
  const HexAvatar({super.key, required this.plan, required this.initials, this.size = 28, this.selected = false});
  final Plan? plan;
  final String initials;
  final double size;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    return AnimatedSwitcher(
      duration: M.d(context, M.slow),
      switchInCurve: M.overshoot,
      transitionBuilder: (child, a) => RotationTransition(
        turns: Tween(begin: -1 / 6, end: 0.0).animate(a),
        child: ScaleTransition(scale: a, child: child),
      ),
      child: CustomPaint(
        key: ValueKey(plan),
        size: Size(size, size * 32 / 30),
        painter: _HexPainter(plan, selected ? P.tint : P.ink2),
        child: SizedBox(
          width: size,
          height: size * 32 / 30,
          child: Center(
            child: Padding(
              padding: EdgeInsets.only(top: size * 0.04),
              child: Text(
                initials,
                style: TextStyle(fontFamily: 'Inter', fontSize: size * 0.3, fontWeight: FontWeight.w700, letterSpacing: 0, color: plan?.ink == null ? (selected ? P.tint : P.ink2) : _inkFor(plan!)),
              ),
            ),
          ),
        ),
      ),
    );
  }

  static Color _inkFor(Plan p) => switch (p) { Plan.gold => const Color(0xFF3D2A0C), Plan.platinum => const Color(0xFFFFFFFF), Plan.black => P.champagne };
}

class _HexPainter extends CustomPainter {
  _HexPainter(this.plan, this.outline);
  final Plan? plan;
  final Color outline;

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 30;
    final path = Path()
      ..moveTo(15 * k, 2.6 * k)
      ..lineTo(26.4 * k, 9.1 * k)
      ..lineTo(26.4 * k, 22.9 * k)
      ..lineTo(15 * k, 29.4 * k)
      ..lineTo(3.6 * k, 22.9 * k)
      ..lineTo(3.6 * k, 9.1 * k)
      ..close();
    if (plan == null) {
      canvas.drawPath(path, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5 * k
        ..strokeJoin = StrokeJoin.round
        ..color = outline);
      return;
    }
    final shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: plan!.hex).createShader(Offset.zero & size);
    canvas
      ..drawPath(path, Paint()..shader = shader)
      ..drawPath(path, Paint()
        ..shader = shader
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.6 * k
        ..strokeJoin = StrokeJoin.round);
  }

  @override
  bool shouldRepaint(_HexPainter old) => old.plan != plan || old.outline != outline;
}

/// The Home Screen icon for each plan, as shown in Profile → App icon.
class AppIconArt extends StatelessWidget {
  const AppIconArt(this.icon, {super.key, this.size = 72});
  final AppIcon icon;
  final double size;

  static const _art = {
    AppIcon.persimon: ([Color(0xFFFEF7F5), Color(0xFFFEF7F5)], P.tint2, P.tint),
    AppIcon.gold: ([Color(0xFFEBD9AE), Color(0xFFA27C38)], Color(0xFFFFF7E2), Color(0xFF5A3E12)),
    AppIcon.platinum: ([Color(0xFF5D6976), Color(0xFF232A32)], Color(0xFFFFFFFF), Color(0xFFDCE3EA)),
    AppIcon.black: ([Color(0xFF2C2C2E), Color(0xFF0A0A0B)], Color(0xFFD2B27A), Color(0xFFEFE3C6)),
  };

  @override
  Widget build(BuildContext context) {
    final (bg, c0, c1) = _art[icon]!;
    return Container(
      width: size,
      height: size,
      decoration: ShapeDecoration(
        shape: ContinuousRectangleBorder(borderRadius: BorderRadius.circular(size * 0.45)),
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: bg),
        shadows: const [BoxShadow(color: Color(0x22000000), blurRadius: 10, offset: Offset(0, 4))],
      ),
      alignment: Alignment.center,
      child: PersimonMark(size: size * 0.62, c0: c0, c1: c1),
    );
  }
}
