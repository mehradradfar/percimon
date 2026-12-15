import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:go_router/go_router.dart';

import '../core/theme.dart';
import '../data/models.dart';
import '../data/seed.dart';
import 'motion.dart';
import 'widgets.dart';

String routeFor(CatalogItem i) => switch (i.kind) { ItemKind.product => '/product/${i.id}', ItemKind.service => '/service/${i.id}', ItemKind.event => '/event/${i.id}' };

/// A catalog card: photo, eyebrow, name, price. The photo flies into the detail page.
class ItemCard extends StatelessWidget {
  const ItemCard(this.item, {super.key, this.width = 160, this.wide = false, this.heroPrefix = 'card'});
  final CatalogItem item;
  final double width;
  final bool wide;
  final String heroPrefix;

  @override
  Widget build(BuildContext context) => Pressable(
        onTap: () => context.push(routeFor(item), extra: '$heroPrefix-${item.id}'),
        semantics: item.name,
        child: SizedBox(
          width: width,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Photo(item.asset, aspect: wide ? 4 / 3 : 1, radius: R.tile, hero: '$heroPrefix-${item.id}'),
            const SizedBox(height: 8),
            Text(item.eyebrow, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.caption),
            Text(item.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.subhead.copyWith(fontWeight: FontWeight.w600)),
            Text(item.priceLabel, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.footnote),
          ]),
        ),
      );
}

/// A horizontal shelf that scrolls with snapping.
class Shelf extends StatelessWidget {
  const Shelf({super.key, required this.children, this.height = 236, this.itemWidth = 160});
  final List<Widget> children;
  final double height, itemWidth;
  @override
  Widget build(BuildContext context) => SizedBox(
        height: height,
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          physics: const BouncingScrollPhysics(),
          padding: const EdgeInsets.symmetric(horizontal: 20),
          itemCount: children.length,
          separatorBuilder: (_, _) => const SizedBox(width: 12),
          itemBuilder: (_, i) => Reveal(delay: Reveal.step(i, ms: 60), offset: 0, child: children[i]),
        ),
      );
}

/// One request: thumbnail, title, status dot and the next thing to know.
class RequestCell extends StatelessWidget {
  const RequestCell(this.r, {super.key, this.onTap, this.heroPrefix = 'req'});
  final ConciergeRequest r;
  final VoidCallback? onTap;
  final String heroPrefix;

  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap ?? () => context.push('/request/${r.id}', extra: '$heroPrefix-${r.id}'),
        scale: 0.98,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 9),
          child: Row(children: [
            Photo(r.asset, width: 52, height: 52, radius: 12, hero: '$heroPrefix-${r.id}'),
            const SizedBox(width: 14),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(r.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.headline.copyWith(fontSize: 16)),
                const SizedBox(height: 2),
                AnimatedSwitcher(duration: M.base, child: StatusLine(r.label, r.tone, key: ValueKey(r.label))),
                Text(r.sub, maxLines: 1, overflow: TextOverflow.ellipsis, style: T.caption),
              ]),
            ),
            const Icon(CupertinoIcons.chevron_forward, size: 16, color: P.ink3),
          ]),
        ),
      );
}

/// The plan card members choose from: metal gradient, price, and what's included.
class PlanCard extends StatelessWidget {
  const PlanCard(this.plan, {super.key, this.selected = false, this.current = false, this.onTap, this.width = 282});
  final Plan plan;
  final bool selected, current;
  final VoidCallback? onTap;
  final double? width;

  @override
  Widget build(BuildContext context) {
    final card = AnimatedContainer(
      duration: M.d(context, M.base),
      curve: M.ios,
      width: width,
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 22),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        gradient: LinearGradient(begin: const Alignment(-0.6, -1), end: const Alignment(0.6, 1), colors: plan.card),
        boxShadow: [
          if (selected) const BoxShadow(color: P.bg, spreadRadius: 2),
          if (selected) const BoxShadow(color: P.tint, spreadRadius: 4),
          BoxShadow(color: plan.card.last.withValues(alpha: 0.35), blurRadius: 22, offset: const Offset(0, 10)),
        ],
      ),
      child: DefaultTextStyle(
        style: T.subhead.copyWith(color: plan.ink),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
          Row(children: [
            Icon(CupertinoIcons.circle_fill, size: 9, color: plan.ink),
            const SizedBox(width: 7),
            Text(plan.label.toUpperCase(), style: T.footnote.copyWith(color: plan.ink, fontWeight: FontWeight.w700, letterSpacing: 2.3)),
            const Spacer(),
            if (current)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(9), border: Border.all(color: plan.ink)),
                child: Text('YOUR PLAN', style: T.caption.copyWith(color: plan.ink, fontSize: 11, fontWeight: FontWeight.w600, letterSpacing: 0.7)),
              ),
          ]),
          const SizedBox(height: 12),
          Text.rich(TextSpan(children: [
            TextSpan(text: plan.price, style: T.price.copyWith(color: plan.ink)),
            TextSpan(text: ' / year', style: T.subhead.copyWith(color: plan.ink.withValues(alpha: 0.72), fontWeight: FontWeight.w500)),
          ])),
          const SizedBox(height: 12),
          for (final s in Seed.planServices[plan]!)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Padding(padding: const EdgeInsets.only(top: 2), child: Icon(CupertinoIcons.checkmark_alt, size: 16, color: plan.ink.withValues(alpha: 0.85))),
                const SizedBox(width: 8),
                Expanded(child: Text(s, style: T.subhead.copyWith(color: plan.ink, height: 1.3))),
              ]),
            ),
        ]),
      ),
    );
    return Pressable(onTap: onTap, scale: 0.98, semantics: '${plan.label} plan, ${plan.price} a year', child: Tilt(max: 0.07, child: Sheen(child: card)));
  }
}

class CategoryTile extends StatelessWidget {
  const CategoryTile({super.key, required this.label, required this.asset, required this.onTap});
  final String label, asset;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        scale: 0.92,
        child: SizedBox(
          width: 72,
          child: Column(children: [
            Photo(asset, width: 64, height: 64, radius: 16),
            const SizedBox(height: 6),
            Text(label, style: T.caption.copyWith(color: P.ink, fontWeight: FontWeight.w500)),
          ]),
        ),
      );
}

/// The large editorial card ("Winter in Gstaad"), with the photo drifting slowly.
class EditorialCard extends StatefulWidget {
  const EditorialCard({super.key, required this.asset, required this.eyebrow, required this.title, required this.body, required this.onTap});
  final String asset, eyebrow, title, body;
  final VoidCallback onTap;
  @override
  State<EditorialCard> createState() => _EditorialCardState();
}

class _EditorialCardState extends State<EditorialCard> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 14))..repeat(reverse: true);

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Pressable(
        onTap: widget.onTap,
        scale: 0.975,
        child: Container(
          height: 420,
          margin: const EdgeInsets.symmetric(horizontal: 20),
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(R.card + 6), boxShadow: const [BoxShadow(color: Color(0x26000000), blurRadius: 30, offset: Offset(0, 14))]),
          child: Stack(fit: StackFit.expand, children: [
            AnimatedBuilder(
              animation: _c,
              builder: (_, child) => Transform.scale(scale: M.reduced(context) ? 1 : 1.04 + 0.06 * Curves.easeInOut.transform(_c.value), child: child),
              child: Hero(tag: 'card-chalet', child: Image.asset(widget.asset, fit: BoxFit.cover)),
            ),
            const DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x99000000), Color(0x00000000), Color(0x00000000), Color(0xB3000000)], stops: [0, 0.32, 0.55, 1]),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(widget.eyebrow.toUpperCase(), style: T.eyebrow.copyWith(color: const Color(0xD9FFFFFF))),
                const SizedBox(height: 4),
                Text(widget.title, style: T.title1.copyWith(color: P.bg)),
                const Spacer(),
                Text(widget.body, style: T.subhead.copyWith(color: const Color(0xE6FFFFFF))),
              ]),
            ),
          ]),
        ),
      );
}

/// "Can't find it? Ask Elena": the concierge is one tap from anywhere.
class AskCard extends StatelessWidget {
  const AskCard({super.key, required this.plan, required this.onTap});
  final Plan? plan;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        scale: 0.98,
        child: Container(
          margin: const EdgeInsets.fromLTRB(20, 16, 20, 0),
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(R.card), border: Border.all(color: P.line)),
          child: Row(children: [
            ClipOval(child: Image.asset('assets/images/concierge.jpg', width: 42, height: 42, fit: BoxFit.cover)),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text("Can't find it? Ask Elena", style: T.headline.copyWith(fontSize: 16)),
                Text.rich(TextSpan(style: T.footnote, children: [
                  if (plan != null) TextSpan(text: '${plan!.label} priority', style: T.footnote.copyWith(color: P.gold, fontWeight: FontWeight.w600)),
                  TextSpan(text: plan != null ? ' · replies in 15 minutes' : 'Usually replies in 15 minutes'),
                ])),
              ]),
            ),
            const Icon(CupertinoIcons.chevron_forward, size: 18, color: P.ink3),
          ]),
        ),
      );
}
