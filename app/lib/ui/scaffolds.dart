import 'dart:ui' show ImageFilter;

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:go_router/go_router.dart';

import '../core/theme.dart';
import 'widgets.dart';

/// A tab's root page: eyebrow and large title that fold into a frosted bar as you scroll.
class LargeTitlePage extends StatefulWidget {
  const LargeTitlePage({super.key, required this.title, required this.slivers, this.eyebrow, this.actions = const [], this.tabBarSpace = true});
  final String title;
  final Widget? eyebrow;
  final List<Widget> actions;
  final List<Widget> slivers;
  final bool tabBarSpace;

  @override
  State<LargeTitlePage> createState() => _LargeTitlePageState();
}

class _LargeTitlePageState extends State<LargeTitlePage> {
  final _scroll = ScrollController();

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Stack(children: [
        CustomScrollView(
          controller: _scroll,
          physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, top + 14, 16, 4),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  if (widget.eyebrow != null) SizedBox(height: 16, child: widget.eyebrow),
                  Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                    Expanded(
                      child: AnimatedBuilder(
                        animation: _scroll,
                        builder: (_, child) {
                          // stretch slightly when pulled down, like iOS large titles
                          final o = _scroll.hasClients ? _scroll.offset : 0.0;
                          final s = o < 0 ? 1 + (-o / 900).clamp(0.0, 0.12) : 1.0;
                          return Transform.scale(scale: s, alignment: Alignment.centerLeft, child: child);
                        },
                        child: Text(widget.title, style: T.largeTitle),
                      ),
                    ),
                    for (final a in widget.actions) Padding(padding: const EdgeInsets.only(left: 8, bottom: 2), child: a),
                  ]),
                ]),
              ),
            ),
            ...widget.slivers,
            SliverToBoxAdapter(child: SizedBox(height: widget.tabBarSpace ? 120 : 40)),
          ],
        ),
        // compact bar
        AnimatedBuilder(
          animation: _scroll,
          builder: (_, _) {
            final o = _scroll.hasClients ? _scroll.offset : 0.0;
            final t = ((o - 40) / 30).clamp(0.0, 1.0);
            return IgnorePointer(
              ignoring: t < 0.5,
              child: Opacity(
                opacity: t,
                child: ClipRect(
                  child: BackdropFilter(
                    filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
                    child: Container(
                      height: top + 46,
                      padding: EdgeInsets.only(top: top),
                      decoration: const BoxDecoration(color: Color(0xD9FFFFFF), border: Border(bottom: BorderSide(color: P.line, width: 0.5))),
                      alignment: Alignment.center,
                      child: Text(widget.title, style: T.headline),
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ]),
    );
  }
}

/// A pushed page with a plain title bar: back on the left, actions on the right.
class DetailPage extends StatelessWidget {
  const DetailPage({super.key, required this.title, required this.children, this.actions = const [], this.bottom, this.controller});
  final String title;
  final List<Widget> children;
  final List<Widget> actions;
  final Widget? bottom;
  final ScrollController? controller;

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Column(children: [
        Container(
          height: top + 54,
          padding: EdgeInsets.fromLTRB(12, top + 6, 12, 6),
          child: Row(children: [
            GlassButton(CupertinoIcons.chevron_back, label: 'Back', onTap: () => context.pop()),
            Expanded(child: Center(child: Text(title, style: T.headline, maxLines: 1, overflow: TextOverflow.ellipsis))),
            if (actions.isEmpty) const SizedBox(width: 40) else Row(mainAxisSize: MainAxisSize.min, children: actions),
          ]),
        ),
        Expanded(child: ListView(controller: controller, physics: const BouncingScrollPhysics(), padding: const EdgeInsets.only(bottom: 40), children: children)),
        ?bottom,
      ]),
    );
  }
}

/// A product, service or event: a photo that stretches when pulled and drifts when
/// scrolled, glass buttons over it, and a frosted action bar at the bottom.
class HeroPage extends StatefulWidget {
  const HeroPage({super.key, required this.image, required this.title, required this.children, this.heroTag, this.actions = const [], this.bottom, this.imageHeight = 400});
  final String image, title;
  final String? heroTag;
  final List<Widget> children, actions;
  final Widget? bottom;
  final double imageHeight;

  @override
  State<HeroPage> createState() => _HeroPageState();
}

class _HeroPageState extends State<HeroPage> {
  final _scroll = ScrollController();

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    final h = widget.imageHeight;
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Stack(children: [
        CustomScrollView(
          controller: _scroll,
          physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
          slivers: [
            SliverToBoxAdapter(
              child: AnimatedBuilder(
                animation: _scroll,
                builder: (_, child) {
                  final o = _scroll.hasClients ? _scroll.offset : 0.0;
                  return SizedBox(
                    height: h,
                    child: OverflowBox(
                      alignment: Alignment.bottomCenter,
                      maxHeight: h + (o < 0 ? -o : 0),
                      child: Transform.translate(offset: Offset(0, o > 0 ? o * 0.45 : 0), child: SizedBox(height: h + (o < 0 ? -o : 0), width: double.infinity, child: child)),
                    ),
                  );
                },
                child: Photo(widget.image, radius: 0, hero: widget.heroTag),
              ),
            ),
            SliverToBoxAdapter(
              child: Container(
                transform: Matrix4.translationValues(0, -22, 0),
                decoration: const BoxDecoration(color: P.bg, borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
                padding: const EdgeInsets.only(top: 22),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: widget.children),
              ),
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 120)),
          ],
        ),
        // frosted title bar that appears once the photo has scrolled away
        AnimatedBuilder(
          animation: _scroll,
          builder: (_, _) {
            final o = _scroll.hasClients ? _scroll.offset : 0.0;
            final t = ((o - (h - top - 120)) / 60).clamp(0.0, 1.0);
            return Stack(children: [
              Opacity(
                opacity: t,
                child: ClipRect(
                  child: BackdropFilter(
                    filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
                    child: Container(
                      height: top + 56,
                      padding: EdgeInsets.only(top: top),
                      color: const Color(0xE0FFFFFF),
                      alignment: Alignment.center,
                      child: Padding(padding: const EdgeInsets.symmetric(horizontal: 110), child: Text(widget.title, style: T.headline, maxLines: 1, overflow: TextOverflow.ellipsis)),
                    ),
                  ),
                ),
              ),
              Padding(
                padding: EdgeInsets.fromLTRB(14, top + 8, 14, 0),
                child: Row(children: [
                  GlassButton(CupertinoIcons.chevron_back, label: 'Back', dark: t < 0.5, onTap: () => context.pop()),
                  const Spacer(),
                  for (final a in widget.actions) Padding(padding: const EdgeInsets.only(left: 8), child: a),
                ]),
              ),
            ]);
          },
        ),
        if (widget.bottom != null) Positioned(left: 0, right: 0, bottom: 0, child: widget.bottom!),
      ]),
    );
  }
}
