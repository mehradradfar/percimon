import 'dart:async';

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/config.dart';
import '../core/format.dart';
import '../core/theme.dart';
import '../data/models.dart';
import '../data/seed.dart';
import '../state/state.dart';
import '../ui/cards.dart';
import '../ui/motion.dart';
import '../ui/scaffolds.dart';
import '../ui/sheets.dart';
import '../ui/shell.dart';
import '../ui/widgets.dart';
import 'ask.dart';

// ---------------------------------------------------------------- 4.1 requests

class RequestsScreen extends ConsumerStatefulWidget {
  const RequestsScreen({super.key});
  @override
  ConsumerState<RequestsScreen> createState() => _RequestsScreenState();
}

class _RequestsScreenState extends ConsumerState<RequestsScreen> {
  bool _active = true;

  @override
  Widget build(BuildContext context) {
    final all = ref.watch(requestsProvider);
    final plan = ref.watch(memberProvider.select((m) => m.plan));
    final need = all.where((r) => r.active && r.needsYou).toList();
    final progress = all.where((r) => r.active && !r.needsYou).toList();
    final done = all.where((r) => !r.active).toList();
    return LargeTitlePage(
      title: 'Requests',
      eyebrow: TierEyebrow(plan: plan),
      actions: [GlassButton(CupertinoIcons.plus, label: 'New request', onTap: () => openAsk(context))],
      slivers: [
        SliverList.list(children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
            child: Segmented<bool>(value: _active, options: const [(true, 'Active'), (false, 'Completed')], onChanged: (v) => setState(() => _active = v)),
          ),
          AnimatedSwitcher(
            duration: M.d(context, M.base),
            transitionBuilder: (c, a) => FadeTransition(opacity: a, child: SlideTransition(position: Tween(begin: const Offset(0, 0.02), end: Offset.zero).animate(a), child: c)),
            child: Column(
              key: ValueKey(_active),
              children: _active
                  ? [
                      if (need.isNotEmpty) Group(header: 'Needs your attention', children: [for (final (i, r) in need.indexed) Reveal(delay: Reveal.step(i), child: RequestCell(r))]),
                      Group(header: 'In progress', children: [for (final (i, r) in progress.indexed) Reveal(delay: Reveal.step(i + need.length), child: RequestCell(r))]),
                    ]
                  : [Group(footer: 'Receipts stay here for seven years.', children: [for (final r in done) RequestCell(r)])],
            ),
          ),
        ]),
      ],
    );
  }
}

// ---------------------------------------------------------------- 4.2 request detail

class RequestScreen extends ConsumerWidget {
  const RequestScreen({super.key, required this.id, this.heroTag});
  final String id;
  final String? heroTag;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final r = ref.watch(requestsProvider).firstWhere((x) => x.id == id, orElse: () => Seed.requests.first);
    final member = ref.watch(memberProvider);
    final quote = r.id == 'patek' && r.step == Stage.quoted;

    Widget card() {
      if (quote) {
        return _Card(children: [
          Row(children: [
            ClipOval(child: Image.asset('assets/images/concierge.jpg', width: 26, height: 26, fit: BoxFit.cover)),
            const SizedBox(width: 8),
            Text('Quote from Elena · valid until 24 Dec', style: T.footnote),
          ]),
          const SizedBox(height: 10),
          Text(eur(r.amount), style: T.price),
          const SizedBox(height: 2),
          Text(Seed.quote.note, style: T.subhead.copyWith(color: P.ink2)),
          const SizedBox(height: 16),
          Row(children: [
            Expanded(child: PButton('Accept & Pay', onTap: () => openCheckout(context, r))),
            const SizedBox(width: 10),
            Expanded(child: PButton('Message', style: BtnStyle.tinted, onTap: () => context.push('/conversation/${r.threadId}'))),
          ]),
        ]);
      }
      if (r.id == 'patek') {
        final deposit = r.label.startsWith('Deposit');
        return _Card(children: [
          Text('${deposit ? 'Deposit paid' : 'Paid in full'} · Visa •••• 4417', style: T.footnote),
          const SizedBox(height: 4),
          Text(deposit ? eur((r.amount * 0.3).round()) : eur(r.amount), style: T.price),
          Text('${deposit ? '${eur(r.amount - (r.amount * 0.3).round())} due on delivery. ' : ''}Insured delivery to Frankfurt, ${r.sub.replaceFirst('Arrives ', '')}.', style: T.subhead.copyWith(color: P.ink2)),
        ]);
      }
      if (r.id == 'gstaad' && r.needsYou) {
        return _Card(children: [
          Row(children: [
            ClipOval(child: Image.asset('assets/images/concierge.jpg', width: 26, height: 26, fit: BoxFit.cover)),
            const SizedBox(width: 8),
            Text('Elena asked', style: T.footnote),
          ]),
          const SizedBox(height: 10),
          Text('Which dates work, and how many guests?', style: T.body),
          const SizedBox(height: 14),
          PButton('Reply', onTap: () => context.push('/conversation/gstaad')),
        ]);
      }
      return Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 0),
        child: PButton('Message Elena', style: BtnStyle.tinted, icon: CupertinoIcons.chat_bubble_2, onTap: () => context.push('/conversation/${r.threadId}')),
      );
    }

    final details = r.details.isNotEmpty ? r.details : [('Category', r.kind), ('Reference', r.ref), ('Requested', 'This week')];
    return DetailPage(
      title: 'Request',
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
          child: Row(children: [
            Photo(r.asset, width: 64, height: 64, radius: 14, hero: heroTag),
            const SizedBox(width: 14),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(r.title, style: T.title3), Text('${r.ref} · ${r.kind}', style: T.footnote)])),
          ]),
        ),
        _Card(children: [
          AnimatedSwitcher(duration: M.base, child: Align(key: ValueKey(r.label), alignment: Alignment.centerLeft, child: Text(r.label, style: T.headline.copyWith(color: toneColor(r.tone))))),
          Text(r.sub, style: T.footnote),
          const SizedBox(height: 16),
          ProgressTrack(step: r.step, tone: r.tone),
        ]),
        card(),
        Group(header: 'Details', children: [for (final (k, v) in details) PRow(k, value: v)]),
        if (r.id == 'patek')
          Group(header: 'Documents', children: [
            PRow('Certificate of authenticity', icon: CupertinoIcons.doc_text, chevron: true, onTap: () => ref.island('Certificate of authenticity', sub: 'Opens when the backend is connected')),
            PRow('Seller condition report', icon: CupertinoIcons.doc_text, chevron: true, onTap: () => ref.island('Seller condition report', sub: 'Opens when the backend is connected')),
          ]),
        if (member.plan != null && r.id == 'patek' && quote)
          Padding(padding: const EdgeInsets.fromLTRB(20, 20, 20, 0), child: Text('Insured delivery is included with ${member.plan!.label}.', style: T.footnote.copyWith(color: P.gold))),
      ],
    );
  }
}

class _Card extends StatelessWidget {
  const _Card({required this.children});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.fromLTRB(20, 18, 20, 0),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(R.card + 2), border: Border.all(color: P.line)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: children),
      );
}

// ---------------------------------------------------------------- 4.3 checkout

Future<void> openCheckout(BuildContext context, ConciergeRequest r) => showSheet<void>(context, (context, scroll) => CheckoutSheet(scroll: scroll, request: r));

class CheckoutSheet extends ConsumerStatefulWidget {
  const CheckoutSheet({super.key, required this.scroll, required this.request});
  final ScrollController scroll;
  final ConciergeRequest request;
  @override
  ConsumerState<CheckoutSheet> createState() => _CheckoutSheetState();
}

class _CheckoutSheetState extends ConsumerState<CheckoutSheet> {
  bool _deposit = false;
  final _picks = {'deliver': 'Home · Frankfurt', 'ddate': 'Dec 28 – 30', 'card': 'Visa •••• 4417'};
  var _state = BtnState.idle;

  int get _total => widget.request.amount;
  int get _due => _deposit ? (_total * 0.3).round() : _total;

  Future<void> _pay() async {
    final member = ref.read(memberProvider);
    if (_due > Config.kycLimit && member.kyc != Kyc.verified) {
      final ok = await openKyc(context);
      if (!ok || !mounted) return;
    }
    setState(() => _state = BtnState.busy);
    await ref.read(requestsProvider.notifier).pay(widget.request.id, deposit: _deposit, delivery: _picks['ddate']!);
    if (!mounted) return;
    await HapticFeedback.heavyImpact();
    setState(() => _state = BtnState.done);
    await Future<void>.delayed(const Duration(milliseconds: 800));
    if (!mounted) return;
    Navigator.pop(context);
    ref.island(_deposit ? 'Deposit paid' : 'Payment complete', sub: '${eur(_due)} · ${widget.request.title}', success: true);
  }

  Widget _row(String key, String label, IconData icon) => PRow(
        label,
        icon: icon,
        value: _picks[key],
        trailing: const Padding(padding: EdgeInsets.only(left: 6), child: Icon(CupertinoIcons.chevron_up_chevron_down, size: 14, color: P.ink3)),
        onTap: () async {
          final v = await pickOne(context, title: label, options: Seed.menus[key]!, selected: _picks[key]);
          if (v != null) setState(() => _picks[key] = v);
        },
      );

  @override
  Widget build(BuildContext context) {
    final r = widget.request;
    final member = ref.watch(memberProvider);
    final bold = T.body.copyWith(fontWeight: FontWeight.w700);
    return SheetScaffold(
      scroll: widget.scroll,
      title: 'Checkout',
      leading: HeaderButton('Cancel', onTap: () => Navigator.pop(context)),
      bottom: PButton('Pay ${eur(_due)}', state: _state, onTap: _pay),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
          child: Row(children: [
            Photo(r.asset, width: 52, height: 52, radius: 12),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(r.title, style: T.headline), Text('Patek Philippe · Quote ${r.ref}', style: T.footnote)])),
          ]),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Segmented<bool>(value: _deposit, options: const [(false, 'Pay in full'), (true, '30% deposit')], onChanged: (v) => setState(() => _deposit = v)),
        ),
        Group(children: [
          _row('deliver', 'Deliver to', CupertinoIcons.house),
          _row('ddate', 'Delivery', CupertinoIcons.calendar),
          _row('card', 'Pay with', CupertinoIcons.creditcard),
        ]),
        Group(footer: 'Deposits are refundable for 48 hours.', children: [
          PRow('Subtotal', value: eur(_total)),
          PRow('Insured delivery', value: 'Included with ${member.plan?.label ?? 'your plan'}', valueColor: P.gold),
          AnimatedSize(
            duration: M.base,
            curve: M.ios,
            child: Column(children: [
              if (_deposit) PRow('Due on delivery', value: eur(_total - _due)),
              PRow(_deposit ? 'Due today' : 'Total', trailing: RollingText(eur(_due), style: bold)),
            ]),
          ),
        ]),
        Group(children: [
          PRow('Identity check',
              icon: CupertinoIcons.checkmark_shield,
              sub: 'Needed once for purchases over ${eur(Config.kycLimit)}',
              value: member.kyc == Kyc.verified ? 'Verified' : 'Before paying',
              valueColor: member.kyc == Kyc.verified ? P.green : null),
        ]),
      ],
    );
  }
}

// ---------------------------------------------------------------- 4.4 identity check, 4.5 partner page

/// Resolves true once the member is verified.
Future<bool> openKyc(BuildContext context) async {
  final ok = await showSheet<bool>(context, (context, scroll) => KycSheet(scroll: scroll));
  return ok ?? false;
}

class KycSheet extends ConsumerWidget {
  const KycSheet({super.key, required this.scroll});
  final ScrollController scroll;

  Future<void> _continue(BuildContext context, WidgetRef ref) async {
    final member = ref.read(memberProvider.notifier);
    member.setKyc(Kyc.pending);
    bool verified;
    if (Config.demoKyc) {
      verified = await Navigator.of(context).push<bool>(CupertinoPageRoute(fullscreenDialog: true, builder: (_) => const KycBrowser())) ?? false;
    } else {
      // The real thing: the partner's page in an in-app browser (SFSafariViewController / Custom Tabs).
      // The backend learns the result from the partner and updates the member.
      await launchUrl(Uri.parse(Config.kycUrl), mode: LaunchMode.inAppBrowserView);
      verified = false;
    }
    member.setKyc(verified ? Kyc.verified : Kyc.none);
    if (context.mounted) Navigator.pop(context, verified);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    const features = [
      (CupertinoIcons.creditcard, 'Have your ID ready', 'A passport or national ID card.'),
      (CupertinoIcons.person, 'Take a quick selfie', "To confirm it's really you."),
      (CupertinoIcons.lock, 'Done once', 'After that, pay any amount without checks.'),
    ];
    return SheetScaffold(
      scroll: scroll,
      leading: HeaderButton('Cancel', onTap: () => Navigator.pop(context, false)),
      bottom: PButton('Continue to verification', onTap: () => _continue(context, ref)),
      children: [
        const SizedBox(height: 8),
        const Center(child: Reveal(child: Icon(CupertinoIcons.checkmark_shield, size: 60, color: P.tint))),
        Padding(padding: const EdgeInsets.fromLTRB(30, 16, 30, 8), child: Text('Verify your identity', textAlign: TextAlign.center, style: T.title1)),
        Padding(
          padding: const EdgeInsets.fromLTRB(30, 0, 30, 28),
          child: Text("Purchases over ${eur(Config.kycLimit)} need a one-time identity check. It takes about three minutes on our verification partner's secure page.", textAlign: TextAlign.center, style: T.body.copyWith(color: P.ink2)),
        ),
        for (final (i, (icon, title, text)) in features.indexed)
          Reveal(
            delay: Duration(milliseconds: 120 + i * 100),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(34, 0, 34, 22),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Icon(icon, size: 28, color: P.tint),
                const SizedBox(width: 18),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(title, style: T.headline), Text(text, style: T.subhead.copyWith(color: P.ink2))])),
              ]),
            ),
          ),
      ],
    );
  }
}

/// Stand-in for the partner's page inside an in-app browser, used until the partner is chosen.
class KycBrowser extends StatefulWidget {
  const KycBrowser({super.key});
  @override
  State<KycBrowser> createState() => _KycBrowserState();
}

class _KycBrowserState extends State<KycBrowser> {
  int _step = 0; // 0 not started, 1–3 steps, 4 done
  Timer? _t;

  void _start() {
    setState(() => _step = 1);
    _t = Timer.periodic(const Duration(milliseconds: 1100), (t) {
      if (_step >= 4) {
        t.cancel();
        return;
      }
      setState(() => _step++);
      if (_step == 4) HapticFeedback.mediumImpact();
    });
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    const steps = [('Photo of your ID', 'Passport or national ID card'), ('Selfie', 'A short live check'), ('Review', 'Usually under a minute')];
    return CupertinoPageScaffold(
      backgroundColor: const Color(0xFFF7F7F8),
      child: Column(children: [
        Container(
          color: P.bg,
          padding: EdgeInsets.fromLTRB(8, top + 4, 8, 8),
          child: Row(children: [
            CupertinoButton(padding: const EdgeInsets.symmetric(horizontal: 8), onPressed: () => Navigator.pop(context, _step == 4), child: Text('Done', style: T.body.copyWith(color: P.tint, fontWeight: FontWeight.w600))),
            Expanded(
              child: Container(
                height: 36,
                decoration: BoxDecoration(color: const Color(0xFFEFEFF0), borderRadius: BorderRadius.circular(10)),
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [const Icon(CupertinoIcons.lock_fill, size: 13, color: P.ink2), const SizedBox(width: 5), Text('verify.persimon.co', style: T.subhead)]),
              ),
            ),
            const SizedBox(width: 50, child: Icon(CupertinoIcons.textformat_size, size: 20, color: P.ink2)),
          ]),
        ),
        Expanded(
          child: ListView(padding: const EdgeInsets.all(24), children: [
            Row(children: [Container(width: 18, height: 18, decoration: BoxDecoration(color: const Color(0xFF2B5CE6), borderRadius: BorderRadius.circular(5))), const SizedBox(width: 8), Text('Verification partner', style: T.subhead.copyWith(fontWeight: FontWeight.w600))]),
            const SizedBox(height: 30),
            AnimatedSwitcher(
              duration: M.base,
              child: _step == 4
                  ? Column(key: const ValueKey('done'), children: [
                      TweenAnimationBuilder<double>(
                        tween: Tween(begin: 0, end: 1),
                        duration: M.slow,
                        curve: M.overshoot,
                        builder: (_, s, child) => Transform.scale(scale: s, child: child),
                        child: Container(width: 76, height: 76, decoration: const BoxDecoration(color: P.green, shape: BoxShape.circle), child: const Icon(CupertinoIcons.checkmark_alt, color: P.bg, size: 40)),
                      ),
                      const SizedBox(height: 16),
                      Text("You're verified", style: T.title2),
                      const SizedBox(height: 6),
                      Text('Return to Persimon to finish your purchase.', style: T.subhead.copyWith(color: P.ink2)),
                      const SizedBox(height: 26),
                      _WebButton('Return to Persimon', onTap: () => Navigator.pop(context, true)),
                    ])
                  : Column(key: const ValueKey('steps'), crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Confirm your identity', style: T.title2),
                      const SizedBox(height: 6),
                      Text('For Persimon, a one-time check required for purchases over ${eur(Config.kycLimit)}.', style: T.subhead.copyWith(color: P.ink2)),
                      const SizedBox(height: 24),
                      for (final (i, (t, sub)) in steps.indexed)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 16),
                          child: Row(children: [
                            AnimatedContainer(
                              duration: M.base,
                              width: 30,
                              height: 30,
                              decoration: BoxDecoration(shape: BoxShape.circle, color: _step > i + 1 ? P.green : P.bg, border: Border.all(color: _step > i + 1 ? P.green : (_step == i + 1 ? const Color(0xFF2B5CE6) : P.lineStrong), width: 1.5)),
                              alignment: Alignment.center,
                              child: _step > i + 1 ? const Icon(CupertinoIcons.checkmark_alt, size: 16, color: P.bg) : (_step == i + 1 ? const CupertinoActivityIndicator(radius: 7) : Text('${i + 1}', style: T.footnote.copyWith(color: P.ink))),
                            ),
                            const SizedBox(width: 12),
                            Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(t, style: T.headline.copyWith(fontSize: 16)), Text(_step == i + 1 ? 'In progress…' : sub, style: T.footnote)]),
                          ]),
                        ),
                      const SizedBox(height: 10),
                      _WebButton(_step == 0 ? 'Start' : 'Checking…', onTap: _step == 0 ? _start : null),
                    ]),
            ),
            const SizedBox(height: 30),
            Text("Placeholder for the partner's page, opened in an in-app browser.", textAlign: TextAlign.center, style: T.caption.copyWith(color: P.ink3)),
          ]),
        ),
      ]),
    );
  }
}

class _WebButton extends StatelessWidget {
  const _WebButton(this.label, {this.onTap});
  final String label;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        child: Container(
          height: 50,
          decoration: BoxDecoration(color: onTap == null ? const Color(0x992B5CE6) : const Color(0xFF2B5CE6), borderRadius: BorderRadius.circular(10)),
          alignment: Alignment.center,
          child: Text(label, style: T.headline.copyWith(color: P.bg)),
        ),
      );
}

