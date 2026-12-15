import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/config.dart';
import '../core/format.dart';
import '../core/theme.dart';
import '../data/models.dart';
import '../data/seed.dart';
import '../services/app_icon.dart';
import '../state/state.dart';
import '../ui/cards.dart';
import '../ui/hex.dart';
import '../ui/motion.dart';
import '../ui/scaffolds.dart';
import '../ui/sheets.dart';
import '../ui/shell.dart';
import '../ui/widgets.dart';
import 'discover.dart';
import 'requests.dart';

// ---------------------------------------------------------------- 6.1 profile

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final m = ref.watch(memberProvider);
    final saved = ref.watch(savedProvider).length;
    final member = ref.read(memberProvider.notifier);
    return LargeTitlePage(
      title: 'Profile',
      slivers: [
        SliverList.list(children: [
          Padding(padding: const EdgeInsets.fromLTRB(20, 14, 20, 0), child: _TierBar(member: m, onTap: () => openMembership(context))),
          const SizedBox(height: 18),
          PRow(
            '${m.firstName} ${m.lastName}',
            leading: HexAvatar(plan: m.plan, initials: m.initials, size: 56),
            sub: '${m.email.isEmpty ? 'nadia@email.com' : m.email} · Account',
            chevron: true,
            onTap: () => ref.island('Account details', sub: 'Name, email and phone'),
          ),
          Group(header: 'Membership', children: [
            PRow('Plan', icon: CupertinoIcons.sparkles, value: m.plan?.label ?? 'None', chevron: true, onTap: () => openMembership(context)),
            PRow('App icon', icon: CupertinoIcons.square_stack_3d_up, value: m.icon.label, chevron: true, onTap: () => openAppIcon(context)),
          ]),
          Group(header: 'Your collection', children: [
            PRow('Wishlist', icon: CupertinoIcons.heart, value: '$saved', chevron: true, onTap: () => context.push('/wishlist')),
            PRow('Preferences', icon: CupertinoIcons.slider_horizontal_3, chevron: true, onTap: () => context.push('/preferences')),
          ]),
          Group(header: 'Account', children: [
            PRow('Addresses', icon: CupertinoIcons.house, value: '2', chevron: true, onTap: () => ref.island('Addresses', sub: 'Home · Frankfurt, Office · Frankfurt')),
            PRow('Payment', icon: CupertinoIcons.creditcard, value: 'Visa •••• 4417', chevron: true, onTap: () => ref.island('Payment methods', sub: 'Visa •••• 4417, Mastercard •••• 2210')),
          ]),
          Group(header: 'Security', footer: 'Needed once for purchases over ${eur(Config.kycLimit)}.', children: [
            PRow('Identity verification',
                icon: CupertinoIcons.checkmark_shield,
                value: switch (m.kyc) { Kyc.verified => 'Verified', Kyc.pending => 'In review', Kyc.none => 'Not verified' },
                valueColor: m.kyc == Kyc.verified ? P.green : null,
                chevron: m.kyc != Kyc.verified,
                onTap: m.kyc == Kyc.verified ? null : () => openKyc(context)),
          ]),
          Group(header: 'Notifications', footer: 'Elena messages you here first. Email is a backup.', children: [
            PRow('Notifications', icon: CupertinoIcons.bell, trailing: PSwitch(value: m.notifications, onChanged: member.setNotifications)),
            PRow('Concierge updates by email', icon: CupertinoIcons.envelope, trailing: PSwitch(value: m.emailUpdates, onChanged: member.setEmailUpdates)),
          ]),
          Group(header: 'Support', children: [
            PRow('Help & contact', icon: CupertinoIcons.question_circle, chevron: true, onTap: () => context.push('/conversation/elena')),
          ]),
          Group(children: [
            PRow('Sign Out', danger: true, onTap: () async {
              if (await confirmAction(context, title: 'Sign out of Persimon?', action: 'Sign Out', destructive: true)) {
                ref.read(sessionProvider.notifier).signOut();
                if (context.mounted) context.go('/welcome');
              }
            }),
          ]),
          Padding(padding: const EdgeInsets.only(top: 26), child: Center(child: Text('Persimon 0.1 · sample data', style: T.caption.copyWith(color: P.ink3)))),
        ]),
      ],
    );
  }
}

/// The slim bar at the top of Profile: the plan in its own metal, renewal, upgrade.
class _TierBar extends StatelessWidget {
  const _TierBar({required this.member, required this.onTap});
  final MemberState member;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = member.plan;
    final ink = p?.ink ?? P.tint;
    return Pressable(
      onTap: onTap,
      scale: 0.98,
      semantics: p == null ? 'Choose a plan' : '${p.label} member, renews ${member.renews}',
      child: Sheen(
        child: AnimatedContainer(
          duration: M.d(context, M.slow),
          curve: M.ios,
          height: 54,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            gradient: p == null ? null : LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: p.card),
            border: p == null ? Border.all(color: P.tint.withValues(alpha: 0.35)) : null,
          ),
          child: Row(children: [
            if (p != null) ...[
              Icon(CupertinoIcons.circle_fill, size: 8, color: ink),
              const SizedBox(width: 7),
              Text(p.label.toUpperCase(), style: T.footnote.copyWith(color: ink, fontWeight: FontWeight.w700, letterSpacing: 2)),
              const SizedBox(width: 10),
              Expanded(child: Text(member.pendingPlan != null ? 'Becomes ${member.pendingPlan!.label} on ${member.renews}' : 'Renews ${member.renews}', maxLines: 1, overflow: TextOverflow.ellipsis, style: T.footnote.copyWith(color: ink.withValues(alpha: 0.8)))),
              if (p.next != null) Text('Upgrade', style: T.subhead.copyWith(color: ink, fontWeight: FontWeight.w600)),
            ] else ...[
              Expanded(child: Text('No plan yet', style: T.subhead.copyWith(color: P.ink2))),
              Text('Choose a plan', style: T.subhead.copyWith(color: P.tint, fontWeight: FontWeight.w600)),
            ],
            const SizedBox(width: 4),
            Icon(CupertinoIcons.chevron_forward, size: 15, color: ink.withValues(alpha: 0.7)),
          ]),
        ),
      ),
    );
  }
}

// ---------------------------------------------------------------- 6.2 wishlist

class WishlistScreen extends ConsumerStatefulWidget {
  const WishlistScreen({super.key});
  @override
  ConsumerState<WishlistScreen> createState() => _WishlistScreenState();
}

class _WishlistScreenState extends ConsumerState<WishlistScreen> {
  String _f = 'All';
  @override
  Widget build(BuildContext context) {
    final items = ref.watch(catalogProvider);
    final saved = ref.watch(savedProvider).map((id) => items[id]).whereType<CatalogItem>().where((i) => _f == 'All' || (_f == 'Products') == (i.kind == ItemKind.product)).toList();
    return DetailPage(
      title: 'Wishlist',
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
          child: Segmented<String>(value: _f, options: const [('All', 'All'), ('Products', 'Products'), ('Services', 'Services')], onChanged: (v) => setState(() => _f = v)),
        ),
        if (saved.isEmpty)
          Padding(
            padding: const EdgeInsets.only(top: 70),
            child: Column(children: [
              const Icon(CupertinoIcons.heart, size: 40, color: P.ink3),
              const SizedBox(height: 10),
              Text('Nothing here yet', style: T.title3),
              Text('Tap the heart on anything you like to keep it here.', style: T.subhead.copyWith(color: P.ink2)),
            ]),
          )
        else
          ItemGrid(key: ValueKey(_f), items: saved, heroPrefix: 'wish'),
      ],
    );
  }
}

// ---------------------------------------------------------------- 6.3 preferences

class PreferencesScreen extends ConsumerWidget {
  const PreferencesScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final m = ref.watch(memberProvider);
    final n = ref.read(memberProvider.notifier);
    Widget pick(String label, String key) => PRow(
          label,
          value: m.prefs[key],
          trailing: const Padding(padding: EdgeInsets.only(left: 6), child: Icon(CupertinoIcons.chevron_up_chevron_down, size: 14, color: P.ink3)),
          onTap: () async {
            final v = await pickOne(context, title: label, options: Seed.menus[key]!, selected: m.prefs[key]);
            if (v != null) n.setPref(key, v);
          },
        );
    Widget chips(Iterable<String> all, Set<String> on, void Function(String) toggle) => Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 6),
          child: Wrap(spacing: 8, runSpacing: 10, children: [for (final t in all) PChip(t, selected: on.contains(t), onTap: () => toggle(t))]),
        );
    return DetailPage(title: 'Preferences', children: [
      Group(header: 'Sizes', children: [pick('Clothing', 'clothing'), pick('Shoes', 'shoes'), pick('Ring', 'ring')]),
      Group(header: 'Interests', footer: 'Elena uses these to pick what you see in Discover.', children: [chips(Seed.interests, m.interests, n.toggleInterest)]),
      Group(header: 'Food & drink', children: [pick('Dietary', 'dietary'), pick('Favourite cuisine', 'cuisine')]),
      Group(header: 'Favourite brands', children: [chips(Seed.brands, m.brands, n.toggleBrand)]),
    ]);
  }
}

// ---------------------------------------------------------------- 6.4 membership

Future<void> openMembership(BuildContext context, {Plan? select}) => showSheet<void>(context, (context, scroll) => MembershipSheet(scroll: scroll, select: select));

class MembershipSheet extends ConsumerStatefulWidget {
  const MembershipSheet({super.key, required this.scroll, this.select});
  final ScrollController scroll;
  final Plan? select;
  @override
  ConsumerState<MembershipSheet> createState() => _MembershipSheetState();
}

class _MembershipSheetState extends ConsumerState<MembershipSheet> {
  late Plan _sel = widget.select ?? (ref.read(memberProvider).plan?.next ?? ref.read(memberProvider).plan ?? Plan.gold);

  Future<void> _go(Plan? current) async {
    final n = ref.read(memberProvider.notifier);
    if (current != null && current > _sel) {
      n.downgradeAtRenewal(_sel);
      ref.island('${_sel.label} from your renewal', sub: 'You keep ${current.label} until then');
      Navigator.pop(context);
      return;
    }
    final verb = current == null ? 'Join' : 'Upgrade to';
    final ok = await confirmAction(context, title: '$verb ${_sel.label} for ${_sel.price} a year?', message: 'Billed yearly in USD. Cancel any time.', action: '$verb ${_sel.label}');
    if (!ok || !mounted) return;
    await hud(context, task: () => current == null ? n.join(_sel) : n.upgrade(_sel), done: 'Welcome to ${_sel.label}');
    if (!mounted) return;
    Navigator.pop(context);
    ref.island('You are now ${_sel.label}', sub: Seed.planServices[_sel]![1], success: true);
  }

  @override
  Widget build(BuildContext context) {
    final m = ref.watch(memberProvider);
    final cur = m.plan;
    final label = cur == null
        ? 'Join ${_sel.label} · ${_sel.price} a year'
        : _sel > cur
            ? 'Upgrade to ${_sel.label} · ${_sel.price} a year'
            : cur > _sel
                ? 'Switch to ${_sel.label} at renewal'
                : null;
    return SheetScaffold(
      scroll: widget.scroll,
      title: cur == null ? 'Choose a plan' : 'Membership',
      leading: cur == null ? HeaderButton('Cancel', onTap: () => Navigator.pop(context)) : null,
      trailing: cur == null ? null : HeaderButton('Done', bold: true, onTap: () => Navigator.pop(context)),
      bottom: AnimatedSwitcher(
        duration: M.base,
        child: label == null ? const SizedBox(key: ValueKey('none'), height: 0) : PButton(label, key: ValueKey(label), style: cur != null && cur > _sel ? BtnStyle.tinted : BtnStyle.filled, onTap: () => _go(cur)),
      ),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(30, 4, 30, 22),
          child: Column(children: [
            if (cur != null) ...[
              HexAvatar(plan: cur, initials: m.initials, size: 64),
              const SizedBox(height: 10),
              Text(cur.label, style: T.title1),
              Text('${cur.price} a year · renews ${m.renews}', style: T.subhead.copyWith(color: P.ink2)),
            ] else ...[
              Text('Choose your plan', style: T.title1),
              const SizedBox(height: 4),
              Text('Every plan includes Elena, your personal concierge.', textAlign: TextAlign.center, style: T.subhead.copyWith(color: P.ink2)),
            ],
          ]),
        ),
        for (final (i, p) in Plan.values.indexed)
          Reveal(
            delay: Reveal.step(i, ms: 80),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
              child: PlanCard(p, width: null, selected: p == _sel, current: p == cur, onTap: () => setState(() => _sel = p)),
            ),
          ),
        if (cur != null)
          Group(footer: 'Billed yearly in USD. Your plan only changes when you change it, not with what you spend.', children: [
            PRow('Manage subscription', action: true, onTap: () => ref.island('Subscriptions', sub: 'Managed in your App Store account')),
          ])
        else
          Padding(padding: const EdgeInsets.fromLTRB(30, 4, 30, 0), child: Text('Billed yearly in USD. Cancel any time.', textAlign: TextAlign.center, style: T.footnote)),
      ],
    );
  }
}

// ---------------------------------------------------------------- 6.5 app icon

Future<void> openAppIcon(BuildContext context) => showSheet<void>(context, (context, scroll) => AppIconSheet(scroll: scroll));

class AppIconSheet extends ConsumerStatefulWidget {
  const AppIconSheet({super.key, required this.scroll});
  final ScrollController scroll;
  @override
  ConsumerState<AppIconSheet> createState() => _AppIconSheetState();
}

class _AppIconSheetState extends ConsumerState<AppIconSheet> {
  final _shake = <AppIcon, int>{};

  Future<void> _pick(AppIcon icon, bool locked) async {
    if (locked) {
      setState(() => _shake[icon] = (_shake[icon] ?? 0) + 1);
      ref.island('Included with ${icon.plan!.label}', sub: 'Upgrade to unlock this icon');
      return;
    }
    await HapticFeedback.selectionClick();
    ref.read(memberProvider.notifier).setIcon(icon);
    await AppIconService.set(icon);
  }

  @override
  Widget build(BuildContext context) {
    final m = ref.watch(memberProvider);
    return SheetScaffold(
      scroll: widget.scroll,
      title: 'App Icon',
      trailing: HeaderButton('Done', bold: true, onTap: () => Navigator.pop(context)),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(34, 4, 34, 26),
          child: Text('Choose how Persimon looks on your Home Screen. Icons unlock with your plan.', textAlign: TextAlign.center, style: T.body.copyWith(color: P.ink2)),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 30),
          child: Wrap(alignment: WrapAlignment.center, spacing: 22, runSpacing: 26, children: [
            for (final (i, icon) in AppIcon.values.indexed)
              Builder(builder: (context) {
                final locked = icon.plan != null && (m.plan == null || icon.plan! > m.plan!);
                final on = m.icon == icon;
                return Reveal(
                  delay: Reveal.step(i, ms: 70),
                  child: Shake(
                    trigger: _shake[icon] ?? 0,
                    child: Pressable(
                      onTap: () => _pick(icon, locked),
                      semantics: '${icon.label} icon${locked ? ', locked' : ''}',
                      child: SizedBox(
                        width: 120,
                        child: Column(children: [
                          AnimatedContainer(
                            duration: M.base,
                            curve: M.overshoot,
                            padding: const EdgeInsets.all(5),
                            decoration: ShapeDecoration(shape: ContinuousRectangleBorder(borderRadius: BorderRadius.circular(52), side: BorderSide(color: on ? P.tint : const Color(0x00000000), width: 2.5))),
                            child: Stack(clipBehavior: Clip.none, children: [
                              Opacity(opacity: locked ? 0.9 : 1, child: AppIconArt(icon, size: 84)),
                              if (locked)
                                Positioned(
                                  right: -4,
                                  bottom: -4,
                                  child: Container(width: 26, height: 26, decoration: BoxDecoration(color: P.bg, shape: BoxShape.circle, border: Border.all(color: P.line)), child: const Icon(CupertinoIcons.lock_fill, size: 13, color: P.ink2)),
                                ),
                            ]),
                          ),
                          const SizedBox(height: 8),
                          Text(icon.label, style: T.subhead.copyWith(fontWeight: on ? FontWeight.w600 : FontWeight.w400, color: on ? P.tint : P.ink)),
                          if (locked) Text('${icon.plan!.label} plan', style: T.caption),
                        ]),
                      ),
                    ),
                  ),
                );
              }),
          ]),
        ),
      ],
    );
  }
}
