import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/format.dart';
import '../core/theme.dart';
import '../data/models.dart';
import '../data/seed.dart';
import '../state/state.dart';
import '../ui/cards.dart';
import '../ui/motion.dart';
import '../ui/scaffolds.dart';
import '../ui/sheets.dart';
import '../ui/widgets.dart';
import 'ask.dart';
import 'onboarding.dart';
import 'profile.dart';

// ---------------------------------------------------------------- 2.1 discover

class DiscoverScreen extends ConsumerStatefulWidget {
  const DiscoverScreen({super.key});
  @override
  ConsumerState<DiscoverScreen> createState() => _DiscoverScreenState();
}

class _DiscoverScreenState extends ConsumerState<DiscoverScreen> {
  @override
  void initState() {
    super.initState();
    // after sign-up, greet the new member once Discover has landed
    ref.listenManual(helloPendingProvider, (_, pending) {
      if (!pending) return;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        ref.read(helloPendingProvider.notifier).set(false);
        Future<void>.delayed(const Duration(milliseconds: 450), () {
          if (mounted) showSheet<void>(context, (context, scroll) => HelloSheet(scroll: scroll));
        });
      });
    }, fireImmediately: true);
  }

  @override
  Widget build(BuildContext context) {

    final member = ref.watch(memberProvider);
    final place = ref.watch(locationProvider);
    final requests = ref.watch(requestsProvider).where((r) => r.active).toList()..sort((a, b) => (b.needsYou ? 1 : 0) - (a.needsYou ? 1 : 0));
    final items = ref.watch(catalogProvider);
    final need = requests.where((r) => r.needsYou).length;
    var i = 0;
    Widget r(Widget w) => Reveal(delay: Reveal.step(i++, ms: 55), child: w);

    return LargeTitlePage(
      title: 'Discover',
      eyebrow: TierEyebrow(plan: member.plan, date: todayLine()),
      slivers: [
        SliverList.list(children: [
          r(Padding(padding: const EdgeInsets.fromLTRB(20, 12, 20, 0), child: SearchPill(onTap: () => context.push('/search')))),
          if (member.plan == null) ...[
            r(const SectionHeader('Choose your plan', sub: 'Membership unlocks Elena and the collection. Billed yearly.')),
            r(SizedBox(
              height: 330,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                physics: const BouncingScrollPhysics(),
                clipBehavior: Clip.none,
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
                itemCount: Plan.values.length,
                separatorBuilder: (_, _) => const SizedBox(width: 12),
                itemBuilder: (context, k) => Align(alignment: Alignment.topCenter, child: PlanCard(Plan.values[k], onTap: () => openMembership(context, select: Plan.values[k]))),
              ),
            )),
          ],
          if (!member.fresh) ...[
            r(SectionHeader('Your requests', action: 'See All', onAction: () => StatefulNavigationShell.of(context).goBranch(1))),
            for (final x in requests.take(3)) r(RequestCell(x, heroPrefix: 'home')),
            r(Padding(
              padding: const EdgeInsets.fromLTRB(20, 4, 20, 0),
              child: Text(need > 0 ? '$need need${need == 1 ? 's' : ''} your reply · ${requests.length} active in total' : '${requests.length} active', style: T.footnote),
            )),
          ],
          const SizedBox(height: 26),
          r(EditorialCard(
            asset: 'assets/images/chalet.jpg',
            eyebrow: 'Curated collection',
            title: 'Winter in Gstaad',
            body: 'Chalets, private ski guides and après dining, arranged end to end.',
            onTap: () => context.push('/service/chalet', extra: 'card-chalet'),
          )),
          r(AskCard(plan: member.plan, onTap: () => openAsk(context))),
          r(const SectionHeader('Browse')),
          r(SizedBox(
            height: 92,
            child: ListView(scrollDirection: Axis.horizontal, physics: const BouncingScrollPhysics(), padding: const EdgeInsets.symmetric(horizontal: 16), children: [
              CategoryTile(label: 'Watches', asset: 'assets/images/watch-steel.jpg', onTap: () => context.push('/watches')),
              CategoryTile(label: 'Stays', asset: 'assets/images/chalet.jpg', onTap: () => context.push('/service/chalet')),
              CategoryTile(label: 'Dining', asset: 'assets/images/chef.jpg', onTap: () => context.push('/service/chef')),
              CategoryTile(label: 'Transport', asset: 'assets/images/car.jpg', onTap: () => context.push('/service/car')),
              CategoryTile(label: 'Events', asset: 'assets/images/yacht.jpg', onTap: () => context.push('/event/yacht')),
            ]),
          )),
          r(SectionHeader('Exclusive drops', action: 'See All', onAction: () => context.push('/watches'))),
          r(Shelf(children: [for (final id in Seed.drops) ItemCard(items[id]!)])),
          r(SectionHeader(
            place.isHere ? 'Near you' : 'In ${place.city}',
            sub: place.isHere ? 'Based on your current location' : (place.on ? 'Experiences and services in ${place.city}' : 'Location is off · choose a city'),
            trailing: _CityButton(place: place),
          )),
          r(AnimatedSwitcher(
            duration: M.d(context, M.base),
            child: Shelf(
              key: ValueKey(place.city),
              height: 214,
              itemWidth: 236,
              children: [for (final id in Seed.near[place.city]!) ItemCard(items[id]!, width: 236, wide: true, heroPrefix: 'near')],
            ),
          )),
        ]),
      ],
    );
  }
}

class _CityButton extends ConsumerWidget {
  const _CityButton({required this.place});
  final Place place;
  @override
  Widget build(BuildContext context, WidgetRef ref) => Pressable(
        onTap: () async {
          final c = await pickOne(context, title: 'Show experiences in', options: Seed.cities, selected: place.city);
          if (c != null) ref.read(locationProvider.notifier).choose(c);
        },
        scale: 0.92,
        child: Padding(
          padding: const EdgeInsets.only(bottom: 2),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(place.isHere ? CupertinoIcons.location_fill : CupertinoIcons.location, size: 13, color: P.tint),
            const SizedBox(width: 4),
            Text(place.city, style: T.subhead.copyWith(color: P.tint, fontWeight: FontWeight.w500)),
            const SizedBox(width: 3),
            const Icon(CupertinoIcons.chevron_up_chevron_down, size: 12, color: P.tint),
          ]),
        ),
      );
}

/// Two-column grid of catalog cards.
class ItemGrid extends StatelessWidget {
  const ItemGrid({super.key, required this.items, this.heroPrefix = 'grid'});
  final List<CatalogItem> items;
  final String heroPrefix;
  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, box) {
        final w = (box.maxWidth - 40 - 12) / 2;
        return Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Wrap(spacing: 12, runSpacing: 20, children: [
            for (final (i, it) in items.indexed) Reveal(key: ValueKey(it.id), delay: Reveal.step(i, ms: 40), child: ItemCard(it, width: w, heroPrefix: heroPrefix)),
          ]),
        );
      });
}

// ---------------------------------------------------------------- 2.2 search

class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key});
  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  final _q = TextEditingController();
  bool _recent = true;

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final items = ref.watch(catalogProvider);
    final q = _q.text.trim().toLowerCase();
    final hits = q.isEmpty
        ? const <CatalogItem>[]
        : items.values.where((it) => [it.name, it.brand, it.category, it.location, it.kind.name].whereType<String>().join(' ').toLowerCase().contains(q)).toList();
    final top = MediaQuery.paddingOf(context).top;
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Column(children: [
        Padding(
          padding: EdgeInsets.fromLTRB(20, top + 10, 8, 8),
          child: Row(children: [
            Expanded(child: SearchPill(controller: _q, autofocus: true, onChanged: (_) => setState(() {}))),
            CupertinoButton(padding: const EdgeInsets.symmetric(horizontal: 12), onPressed: () => context.pop(), child: Text('Cancel', style: T.body.copyWith(color: P.tint))),
          ]),
        ),
        Expanded(
          child: AnimatedSwitcher(
            duration: M.d(context, M.quick),
            child: ListView(
              key: ValueKey(q.isEmpty),
              physics: const BouncingScrollPhysics(),
              keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
              children: q.isEmpty
                  ? [
                      if (_recent) ...[
                        SectionHeader('Recent', action: 'Clear', onAction: () => setState(() => _recent = false)),
                        PRow('Patek Philippe Nautilus', icon: CupertinoIcons.clock, onTap: () => context.push('/product/nautilus')),
                        PRow('Private chef, Mykonos', icon: CupertinoIcons.clock, onTap: () => context.push('/service/chef')),
                        PRow('Superyacht viewing', icon: CupertinoIcons.clock, onTap: () => context.push('/event/yacht')),
                      ],
                      const SectionHeader('Suggestions'),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 20),
                        child: Wrap(spacing: 8, runSpacing: 10, children: [
                          for (final t in ['Hermès', 'Gstaad', 'Rolex', 'Chauffeur', 'Private chef'])
                            PChip(t, icon: CupertinoIcons.search, onTap: () => setState(() => _q.text = t)),
                        ]),
                      ),
                    ]
                  : hits.isEmpty
                      ? [
                          const SizedBox(height: 80),
                          Center(child: Text('No results for “${_q.text}”', style: T.title3)),
                          const SizedBox(height: 6),
                          Center(child: Text('Elena can find it for you.', style: T.subhead.copyWith(color: P.ink2))),
                          const SizedBox(height: 18),
                          Center(child: PButton('Ask Elena', style: BtnStyle.tinted, small: true, expand: false, onTap: () => openAsk(context, text: _q.text))),
                        ]
                      : [
                          Padding(padding: const EdgeInsets.fromLTRB(20, 10, 20, 14), child: Text('${hits.length} result${hits.length == 1 ? '' : 's'}', style: T.footnote)),
                          ItemGrid(items: hits, heroPrefix: 'search'),
                          const SizedBox(height: 40),
                        ],
            ),
          ),
        ),
      ]),
    );
  }
}

// ---------------------------------------------------------------- 2.3 category

class CategoryScreen extends ConsumerStatefulWidget {
  const CategoryScreen({super.key});
  @override
  ConsumerState<CategoryScreen> createState() => _CategoryScreenState();
}

class _CategoryScreenState extends ConsumerState<CategoryScreen> {
  String _brand = 'All', _sort = 'Featured';

  @override
  Widget build(BuildContext context) {
    final all = ref.watch(catalogProvider);
    final list = Seed.watches.map((id) => all[id]!).where((w) => _brand == 'All' || w.brand == _brand).toList();
    if (_sort != 'Featured') {
      int p(CatalogItem x) => x.price == 0 ? 1 << 30 : x.price;
      list.sort((a, b) => _sort.contains('Low') ? p(a) - p(b) : p(b) - p(a));
    }
    return DetailPage(
      title: 'Watches',
      actions: [
        GlassButton(CupertinoIcons.arrow_up_arrow_down, label: 'Sort', onTap: () async {
          final s = await pickOne(context, title: 'Sort by', options: Seed.menus['sort']!, selected: _sort);
          if (s != null) setState(() => _sort = s);
        }),
      ],
      children: [
        SizedBox(
          height: 44,
          child: ListView(scrollDirection: Axis.horizontal, physics: const BouncingScrollPhysics(), padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 5), children: [
            for (final b in ['All', 'Patek Philippe', 'Rolex', 'Audemars Piguet'])
              Padding(padding: const EdgeInsets.only(right: 8), child: PChip(b, selected: _brand == b, onTap: () => setState(() => _brand = b))),
          ]),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 14),
          child: Text('${_brand == 'All' ? '128 pieces' : '${list.length} of 128 pieces'} · $_sort', style: T.footnote),
        ),
        ItemGrid(key: ValueKey('$_brand$_sort'), items: list, heroPrefix: 'watch'),
      ],
    );
  }
}

