import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:persimon/app.dart';
import 'package:persimon/data/models.dart';
import 'package:persimon/state/state.dart';
import 'package:persimon/ui/cards.dart';

void main() {
  group('membership', () {
    test('new members have no plan until they join; joining sets the plan and a renewal date', () async {
      final c = ProviderContainer();
      addTearDown(c.dispose);
      final m = c.read(memberProvider.notifier);
      m.finishSetup();
      expect(c.read(memberProvider).plan, isNull);
      expect(c.read(memberProvider).fresh, isTrue);
      await m.join(Plan.gold);
      expect(c.read(memberProvider).plan, Plan.gold);
      expect(c.read(memberProvider).fresh, isFalse);
      expect(c.read(memberProvider).renews, isNotNull);
    });

    test('a lower plan waits for renewal; spending never changes the plan', () async {
      final c = ProviderContainer();
      addTearDown(c.dispose);
      await c.read(memberProvider.notifier).upgrade(Plan.black);
      c.read(memberProvider.notifier).downgradeAtRenewal(Plan.gold);
      expect(c.read(memberProvider).plan, Plan.black);
      expect(c.read(memberProvider).pendingPlan, Plan.gold);
      await c.read(requestsProvider.notifier).pay('patek', deposit: false, delivery: 'Dec 28 – 30');
      expect(c.read(memberProvider).plan, Plan.black);
    });

    test('plans are ordered Gold < Platinum < Black', () {
      expect(Plan.platinum > Plan.gold, isTrue);
      expect(Plan.gold.next, Plan.platinum);
      expect(Plan.black.next, isNull);
      expect(Plan.black.price, r'$10,000');
    });
  });

  test('paying a quote moves the request to Paid', () async {
    final c = ProviderContainer();
    addTearDown(c.dispose);
    await c.read(requestsProvider.notifier).pay('patek', deposit: true, delivery: 'Dec 28 – 30');
    final r = c.read(requestsProvider).firstWhere((x) => x.id == 'patek');
    expect(r.step, Stage.paid);
    expect(r.label, 'Deposit paid');
    expect(r.needsYou, isFalse);
  });

  test('Elena replies to a message', () async {
    final c = ProviderContainer();
    addTearDown(c.dispose);
    final before = c.read(threadsProvider).byId['elena']!.messages.length;
    await c.read(threadsProvider.notifier).send('elena', 'Can you call me?');
    expect(c.read(threadsProvider).byId['elena']!.messages.length, before + 1);
    await Future<void>.delayed(const Duration(milliseconds: 3800));
    expect(c.read(threadsProvider).byId['elena']!.messages.length, before + 2);
    expect(c.read(threadsProvider).typing, isNull);
  });

  testWidgets('plan card shows the yearly price and services', (tester) async {
    await tester.pumpWidget(const CupertinoApp(home: Center(child: PlanCard(Plan.platinum))));
    await tester.pump(const Duration(milliseconds: 600));
    expect(find.text('PLATINUM'), findsOneWidget);
    expect(find.text('A dedicated lifestyle manager'), findsOneWidget);
  });

  testWidgets('app starts on the splash and moves to Welcome on tap', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: PersimonApp()));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('Tap to skip'), findsOneWidget);
    await tester.tap(find.text('Tap to skip'));
    await tester.pump(const Duration(milliseconds: 900));
    await tester.pump(const Duration(milliseconds: 900));
    expect(find.textContaining('Everything,'), findsOneWidget);
    expect(find.text('Continue with Email'), findsOneWidget);
  });
}
