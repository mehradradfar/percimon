import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/theme.dart';
import '../data/models.dart';
import '../data/seed.dart';
import '../state/state.dart';
import '../ui/motion.dart';
import '../ui/scaffolds.dart';
import '../ui/sheets.dart';
import '../ui/shell.dart';
import '../ui/widgets.dart';
import 'profile.dart';

List<Widget> _actions(BuildContext context, WidgetRef ref, CatalogItem it, {bool heart = true}) {
  final saved = ref.watch(savedProvider).contains(it.id);
  return [
    GlassButton(CupertinoIcons.share, label: 'Share', dark: true, onTap: () {
      Clipboard.setData(ClipboardData(text: 'https://persimon.co/${it.kind.name}/${it.id}'));
      ref.island('Link copied', sub: it.name);
    }),
    if (heart)
      GlassButton(saved ? CupertinoIcons.heart_fill : CupertinoIcons.heart, label: saved ? 'Remove from wishlist' : 'Save to wishlist', dark: true, active: saved, onTap: () {
        final on = ref.read(savedProvider.notifier).toggle(it.id);
        HapticFeedback.mediumImpact();
        ref.island(on ? 'Saved to your wishlist' : 'Removed from your wishlist', image: it.asset);
      }),
  ];
}

Widget _pickerRow(BuildContext context, String label, String value, String menu, ValueChanged<String> onPick, {IconData? icon}) => PRow(
      label,
      icon: icon,
      value: value,
      trailing: const Padding(padding: EdgeInsets.only(left: 6), child: Icon(CupertinoIcons.chevron_up_chevron_down, size: 14, color: P.ink3)),
      onTap: () async {
        final v = await pickOne(context, title: label, options: Seed.menus[menu]!, selected: value);
        if (v != null) onPick(v);
      },
    );

// ---------------------------------------------------------------- 2.4 product

class ProductScreen extends ConsumerWidget {
  const ProductScreen({super.key, required this.id, this.heroTag});
  final String id;
  final String? heroTag;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final it = ref.watch(catalogProvider)[id] ?? Seed.items['nautilus']!;
    return HeroPage(
      image: it.asset,
      heroTag: heroTag,
      title: it.name,
      actions: _actions(context, ref, it),
      bottom: ActionBar(
        leading: PriceLabel(caption: it.price == 0 ? 'Pricing' : 'Price', value: it.priceLabel),
        child: PButton('Request', onTap: () => openRequest(context, it)),
      ),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Reveal(child: Text(it.brand ?? '', style: T.subhead.copyWith(color: P.tint, fontWeight: FontWeight.w600))),
            Reveal(delay: const Duration(milliseconds: 40), child: Text(it.name, style: T.title1)),
            const SizedBox(height: 2),
            Reveal(delay: const Duration(milliseconds: 80), child: Text(it.priceLabel, style: T.body.copyWith(color: P.ink2))),
            const SizedBox(height: 12),
            Reveal(delay: const Duration(milliseconds: 120), child: Wrap(spacing: 6, runSpacing: 6, children: [for (final (i, t) in it.tags.indexed) Tag(t, strong: i == 0)])),
            const SizedBox(height: 14),
            Reveal(delay: const Duration(milliseconds: 160), child: Text(it.blurb, style: T.body)),
          ]),
        ),
        Group(header: 'Details', children: [for (final (k, v) in it.specs) PRow(k, value: v)]),
        Group(children: [
          PRow('Ask Elena about this piece', icon: CupertinoIcons.chat_bubble_2, action: true, onTap: () => context.push('/conversation/elena')),
          const PRow('Verified by an independent watchmaker', icon: CupertinoIcons.checkmark_seal, sub: 'Authenticity guaranteed or your money back'),
        ]),
      ],
    );
  }
}

// ---------------------------------------------------------------- 2.6 service

class ServiceScreen extends ConsumerStatefulWidget {
  const ServiceScreen({super.key, required this.id, this.heroTag});
  final String id;
  final String? heroTag;
  @override
  ConsumerState<ServiceScreen> createState() => _ServiceScreenState();
}

class _ServiceScreenState extends ConsumerState<ServiceScreen> {
  late final CatalogItem it = ref.read(catalogProvider)[widget.id] ?? Seed.items['chef']!;
  late int _qty = it.defaultQty;
  String _date = Seed.menus['date']!.first;

  @override
  Widget build(BuildContext context) => HeroPage(
        image: it.asset,
        heroTag: widget.heroTag,
        title: it.name,
        imageHeight: 380,
        actions: _actions(context, ref, it),
        bottom: ActionBar(
          leading: PriceLabel(caption: 'Price', value: it.priceLabel),
          child: PButton('Request', onTap: () => openRequest(context, it, qty: _qty, date: _date)),
        ),
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Reveal(child: Text('${it.category} · ${it.location}', style: T.subhead.copyWith(color: P.tint, fontWeight: FontWeight.w600))),
              Reveal(delay: const Duration(milliseconds: 40), child: Text(it.name, style: T.title1)),
              const SizedBox(height: 6),
              Reveal(
                delay: const Duration(milliseconds: 80),
                child: Row(children: [const Icon(CupertinoIcons.location, size: 15, color: P.ink2), const SizedBox(width: 5), Expanded(child: Text(it.meta ?? '', style: T.subhead.copyWith(color: P.ink2)))]),
              ),
            ]),
          ),
          Group(header: "What's included", children: [for (final x in it.includes) PRow(x, icon: CupertinoIcons.checkmark_alt)]),
          Group(header: 'Your booking', footer: 'No charge until you accept a quote.', children: [
            _pickerRow(context, 'Date', _date, 'date', (v) => setState(() => _date = v)),
            PRow(it.unit, trailing: QtyStepper(value: _qty, onChanged: (v) => setState(() => _qty = v))),
          ]),
        ],
      );
}

// ---------------------------------------------------------------- 2.7 event

final rsvpProvider = NotifierProvider<Flag, bool>(Flag.new);

class EventScreen extends ConsumerStatefulWidget {
  const EventScreen({super.key, required this.id, this.heroTag});
  final String id;
  final String? heroTag;
  @override
  ConsumerState<EventScreen> createState() => _EventScreenState();
}

class _EventScreenState extends ConsumerState<EventScreen> {
  bool _cal = false;

  Future<void> _rsvp() async {
    await hud(context, task: () => Future.delayed(const Duration(milliseconds: 900)), done: "You're going");
    ref.read(rsvpProvider.notifier).set(true);
  }

  @override
  Widget build(BuildContext context) {
    final it = ref.watch(catalogProvider)[widget.id] ?? Seed.items['yacht']!;
    final going = ref.watch(rsvpProvider);
    final plan = ref.watch(memberProvider.select((m) => m.plan));
    return HeroPage(
      image: it.asset,
      heroTag: widget.heroTag,
      title: it.name,
      imageHeight: 380,
      actions: _actions(context, ref, it, heart: false),
      bottom: ActionBar(
        leading: going
            ? const PriceLabel(caption: 'Details arrive a week before', value: "You're going", valueColor: P.green)
            : PriceLabel(caption: 'Included with', value: '${(plan ?? Plan.gold).label} membership'),
        child: going
            ? PButton(_cal ? 'In Calendar' : 'Add to Calendar', style: BtnStyle.tinted, icon: _cal ? CupertinoIcons.checkmark_alt : CupertinoIcons.calendar, onTap: () {
                HapticFeedback.lightImpact();
                setState(() => _cal = !_cal);
                if (_cal) ref.island('Added to Calendar', sub: it.meta, success: true);
              })
            : PButton('RSVP', onTap: plan == null ? () => openMembership(context) : _rsvp),
      ),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            AnimatedSize(
              duration: M.base,
              curve: M.ios,
              alignment: Alignment.centerLeft,
              child: Wrap(spacing: 6, children: [
                if (going) const Tag("You're going", strong: true, color: P.green),
                const Tag('Members only', strong: true),
                Tag('${going ? 11 : 12} spots left'),
              ]),
            ),
            const SizedBox(height: 10),
            Text(it.name, style: T.title1),
            const SizedBox(height: 6),
            Row(children: [const Icon(CupertinoIcons.clock, size: 15, color: P.ink2), const SizedBox(width: 5), Text('${it.meta} · ${it.location}', style: T.subhead.copyWith(color: P.ink2))]),
            const SizedBox(height: 14),
            Text(it.blurb, style: T.body),
          ]),
        ),
        Group(header: 'Details', children: [for (final (k, v) in it.specs) PRow(k, value: v)]),
        if (going)
          Group(children: [
            PRow('Cancel RSVP', danger: true, onTap: () async {
              if (await confirmAction(context, title: 'Cancel your RSVP?', message: 'Your spot goes back to the waiting list.', action: 'Cancel RSVP', destructive: true)) {
                ref.read(rsvpProvider.notifier).set(false);
              }
            }),
          ]),
      ],
    );
  }
}

// ---------------------------------------------------------------- 2.5 request sheet

Future<void> openRequest(BuildContext context, CatalogItem it, {int? qty, String? date}) =>
    showSheet<void>(context, (context, scroll) => RequestSheet(scroll: scroll, item: it, qty: qty ?? it.defaultQty, date: date ?? Seed.menus['date']!.first));

class RequestSheet extends ConsumerStatefulWidget {
  const RequestSheet({super.key, required this.scroll, required this.item, required this.qty, required this.date});
  final ScrollController scroll;
  final CatalogItem item;
  final int qty;
  final String date;
  @override
  ConsumerState<RequestSheet> createState() => _RequestSheetState();
}

class _RequestSheetState extends ConsumerState<RequestSheet> {
  late int _qty = widget.qty;
  late String _date = widget.date;
  String _deliver = Seed.menus['deliver']!.first, _budget = 'Flexible';
  final _note = TextEditingController();
  var _state = BtnState.idle;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    setState(() => _state = BtnState.busy);
    final it = widget.item;
    await ref.read(requestsProvider.notifier).submit(
          title: it.name,
          kind: switch (it.kind) { ItemKind.product => 'Product', ItemKind.event => 'Event', ItemKind.service => it.category ?? 'Service' },
          image: it.image,
          note: _note.text,
        );
    if (!mounted) return;
    await HapticFeedback.mediumImpact();
    setState(() => _state = BtnState.done);
    await Future<void>.delayed(const Duration(milliseconds: 700));
    if (!mounted) return;
    Navigator.pop(context);
    ref.island('Sent to Elena', sub: 'She usually replies within 15 minutes', image: 'assets/images/concierge.jpg');
  }

  @override
  Widget build(BuildContext context) {
    final it = widget.item;
    final service = it.kind != ItemKind.product;
    final plan = ref.watch(memberProvider.select((m) => m.plan));
    return SheetScaffold(
      scroll: widget.scroll,
      title: 'Request',
      leading: HeaderButton('Cancel', onTap: () => Navigator.pop(context)),
      bottom: PButton('Send to Elena', icon: CupertinoIcons.arrow_up, state: _state, onTap: _send),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
          child: Row(children: [
            Photo(it.asset, width: 52, height: 52, radius: 12),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(it.name, style: T.headline), Text('${it.eyebrow} · ${it.priceLabel}', style: T.footnote)])),
          ]),
        ),
        Group(
          header: service ? 'Booking' : 'Delivery',
          footer: !service && plan != null ? 'Insured delivery is included with ${plan.label}.' : null,
          children: service
              ? [_pickerRow(context, 'Date', _date, 'date', (v) => setState(() => _date = v)), PRow(it.unit, trailing: QtyStepper(value: _qty, onChanged: (v) => setState(() => _qty = v)))]
              : [_pickerRow(context, 'Deliver to', _deliver, 'deliver', (v) => setState(() => _deliver = v))],
        ),
        Group(children: [_pickerRow(context, 'Budget', _budget, 'budget', (v) => setState(() => _budget = v))]),
        Group(header: 'Note to Elena', footer: 'You only pay once you accept a quote.', children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: CupertinoTextField(
              controller: _note,
              maxLines: 4,
              minLines: 3,
              placeholder: 'Anything Elena should know? (optional)',
              placeholderStyle: T.body.copyWith(color: P.ink3),
              style: T.body,
              cursorColor: P.tint,
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: P.lineStrong)),
            ),
          ),
        ]),
      ],
    );
  }
}
