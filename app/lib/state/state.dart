import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/backend.dart';
import '../data/models.dart';
import '../data/seed.dart';

final backendProvider = Provider<Backend>((ref) => DemoBackend());
final catalogProvider = Provider<Map<String, CatalogItem>>((ref) => Seed.items);

// ---------------------------------------------------------------- member

final class MemberState {
  const MemberState({
    this.email = '',
    this.firstName = 'Nadia',
    this.lastName = 'Kessler',
    this.plan = Plan.gold,
    this.renews = '12 Jan 2027',
    this.fresh = false,
    this.kyc = Kyc.none,
    this.icon = AppIcon.persimon,
    this.interests = const {'Watches', 'Art', 'Villas', 'Fine dining'},
    this.brands = const {'Hermès'},
    this.prefs = const {'clothing': 'M / 48', 'shoes': 'EU 42', 'ring': '54', 'dietary': 'Vegetarian', 'cuisine': 'Japanese'},
    this.notifications = true,
    this.emailUpdates = false,
    this.pendingPlan,
  });

  final String email, firstName, lastName;
  final Plan? plan; // null: registered, hasn't picked a plan
  final String? renews;
  final bool fresh; // just signed up: no requests yet
  final Kyc kyc;
  final AppIcon icon;
  final Set<String> interests, brands;
  final Map<String, String> prefs;
  final bool notifications, emailUpdates;
  final Plan? pendingPlan; // a lower plan that starts at renewal

  String get initials => '${firstName.isEmpty ? 'N' : firstName[0]}${lastName.isEmpty ? '' : lastName[0]}'.toUpperCase();

  MemberState copyWith({
    String? email, String? firstName, Plan? plan, bool clearPlan = false, String? renews, bool? fresh, Kyc? kyc, AppIcon? icon,
    Set<String>? interests, Set<String>? brands, Map<String, String>? prefs, bool? notifications, bool? emailUpdates,
    Plan? pendingPlan, bool clearPending = false,
  }) =>
      MemberState(
        email: email ?? this.email, firstName: firstName ?? this.firstName, lastName: lastName,
        plan: clearPlan ? null : (plan ?? this.plan), renews: renews ?? this.renews, fresh: fresh ?? this.fresh,
        kyc: kyc ?? this.kyc, icon: icon ?? this.icon, interests: interests ?? this.interests, brands: brands ?? this.brands,
        prefs: prefs ?? this.prefs, notifications: notifications ?? this.notifications, emailUpdates: emailUpdates ?? this.emailUpdates,
        pendingPlan: clearPending ? null : (pendingPlan ?? this.pendingPlan),
      );
}

String _nextYear() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  final d = DateTime.now().add(const Duration(days: 365));
  return '${d.day} ${months[d.month - 1]} ${d.year}';
}

class MemberNotifier extends Notifier<MemberState> {
  @override
  MemberState build() => const MemberState();

  void setEmail(String v) => state = state.copyWith(email: v.trim());
  void setName(String v) => state = state.copyWith(firstName: v.trim().isEmpty ? 'Nadia' : v.trim());
  void toggleInterest(String v) => state = state.copyWith(interests: _toggle(state.interests, v));
  void toggleBrand(String v) => state = state.copyWith(brands: _toggle(state.brands, v));
  void setPref(String key, String v) => state = state.copyWith(prefs: {...state.prefs, key: v});
  void setNotifications(bool v) => state = state.copyWith(notifications: v);
  void setEmailUpdates(bool v) => state = state.copyWith(emailUpdates: v);
  void setIcon(AppIcon v) => state = state.copyWith(icon: v);
  void setKyc(Kyc v) => state = state.copyWith(kyc: v);

  /// New sign-ups start without a plan; Discover then shows the plan cards.
  void finishSetup() => state = state.copyWith(clearPlan: true, fresh: true, icon: AppIcon.persimon);

  Future<void> join(Plan plan) async {
    await ref.read(backendProvider).joinPlan(plan);
    state = state.copyWith(plan: plan, renews: _nextYear(), fresh: false, clearPending: true);
  }

  /// Upgrades start now. Plans follow the subscription, never spending.
  Future<void> upgrade(Plan plan) async {
    await ref.read(backendProvider).joinPlan(plan);
    state = state.copyWith(plan: plan, clearPending: true);
  }

  void downgradeAtRenewal(Plan plan) => state = state.copyWith(pendingPlan: plan);

  void reset() => state = const MemberState();

  static Set<String> _toggle(Set<String> s, String v) => s.contains(v) ? ({...s}..remove(v)) : {...s, v};
}

final memberProvider = NotifierProvider<MemberNotifier, MemberState>(MemberNotifier.new);

// ---------------------------------------------------------------- session

enum Session { signedOut, signedIn }

class SessionNotifier extends Notifier<Session> {
  @override
  Session build() => Session.signedOut;
  void signIn() => state = Session.signedIn;
  void signOut() {
    state = Session.signedOut;
    ref.read(memberProvider.notifier).reset();
    ref.invalidate(requestsProvider);
    ref.invalidate(threadsProvider);
    ref.invalidate(savedProvider);
  }
}

final sessionProvider = NotifierProvider<SessionNotifier, Session>(SessionNotifier.new);

// ---------------------------------------------------------------- location

final class Place {
  const Place(this.city, {this.on = true, this.asked = false});
  final String city;
  final bool on; // location services allowed
  final bool asked;

  /// Frankfurt is "here" in the demo, so it reads as Near you.
  bool get isHere => on && city == 'Frankfurt';
}

class LocationNotifier extends Notifier<Place> {
  @override
  Place build() => const Place('Frankfurt');
  void choose(String city) => state = Place(city, on: state.on, asked: true);
  void answer({required bool allow}) => state = Place(allow ? 'Frankfurt' : state.city, on: allow, asked: true);
}

final locationProvider = NotifierProvider<LocationNotifier, Place>(LocationNotifier.new);

// ---------------------------------------------------------------- wishlist

class SavedNotifier extends Notifier<Set<String>> {
  @override
  Set<String> build() => const {'kelly', 'chalet', 'royaloak', 'chef'};
  bool toggle(String id) {
    final on = !state.contains(id);
    state = on ? {...state, id} : ({...state}..remove(id));
    return on;
  }
}

final savedProvider = NotifierProvider<SavedNotifier, Set<String>>(SavedNotifier.new);

// ---------------------------------------------------------------- requests

class RequestsNotifier extends Notifier<List<ConciergeRequest>> {
  @override
  List<ConciergeRequest> build() => Seed.requests;

  ConciergeRequest byId(String id) => state.firstWhere((r) => r.id == id, orElse: () => state.first);

  Future<ConciergeRequest> submit({required String title, required String kind, required String image, String? note}) async {
    final n = 2048 + state.where((r) => r.ref.startsWith('PR-20')).length;
    final r = ConciergeRequest(id: 'new$n', ref: 'PR-$n', title: title, kind: kind, image: image, step: Stage.requested, label: 'Sent', sub: 'Elena is on it', tone: Tone.muted);
    await ref.read(backendProvider).submitRequest(r, note: note);
    state = [r, ...state];
    return r;
  }

  Future<void> pay(String id, {required bool deposit, required String delivery}) async {
    final r = byId(id);
    await ref.read(backendProvider).pay(id, amount: deposit ? (r.amount * 0.3).round() : r.amount, deposit: deposit);
    state = [
      for (final x in state)
        x.id == id ? x.copyWith(step: Stage.paid, label: deposit ? 'Deposit paid' : 'Paid', sub: 'Arrives $delivery', tone: Tone.green, needsYou: false) : x,
    ];
  }

  void answered(String threadId) {
    state = [
      for (final x in state)
        x.threadId == threadId && x.id == 'gstaad' ? x.copyWith(label: 'Elena is shortlisting', sub: 'Three chalets by tomorrow', tone: Tone.muted, needsYou: false) : x,
    ];
  }
}

final requestsProvider = NotifierProvider<RequestsNotifier, List<ConciergeRequest>>(RequestsNotifier.new);

// ---------------------------------------------------------------- messages

final class Threads {
  const Threads(this.byId, {this.typing, this.open});
  final Map<String, Thread> byId;
  final String? typing; // Elena is typing in this thread
  final String? open; // the thread on screen: replies there arrive read

  List<Thread> get list => const ['elena', 'patek', 'gstaad', 'noma'].map((id) => byId[id]).whereType<Thread>().toList();
  int get unread => byId.values.where((t) => t.unread).length;
  Threads copy({Map<String, Thread>? byId, String? typing, bool clearTyping = false, String? open, bool clearOpen = false}) =>
      Threads(byId ?? this.byId, typing: clearTyping ? null : (typing ?? this.typing), open: clearOpen ? null : (open ?? this.open));
}

class ThreadsNotifier extends Notifier<Threads> {
  Timer? _typing;

  @override
  Threads build() {
    final sub = ref.read(backendProvider).replies().listen(_onReply);
    ref.onDispose(() {
      sub.cancel();
      _typing?.cancel();
    });
    return Threads({for (final t in Seed.threads) t.id: t});
  }

  void open(String id) {
    final t = state.byId[id];
    if (t == null) return;
    state = state.copy(byId: {...state.byId, id: t.copyWith(unread: false)}, open: id);
  }

  void close() => state = state.copy(clearOpen: true);

  Future<void> send(String id, String text) async {
    final t = state.byId[id];
    if (t == null || text.trim().isEmpty) return;
    final m = Message(id: 'm${DateTime.now().microsecondsSinceEpoch}', text: text.trim(), mine: true);
    state = state.copy(byId: {...state.byId, id: t.copyWith(messages: [...t.messages, m], time: 'now')});
    if (id == 'gstaad') ref.read(requestsProvider.notifier).answered(id);
    _typing?.cancel();
    _typing = Timer(const Duration(milliseconds: 900), () => state = state.copy(typing: id));
    await ref.read(backendProvider).sendMessage(id, m);
  }

  void _onReply((String, Message) reply) {
    final (id, m) = reply;
    final t = state.byId[id];
    if (t == null) return;
    state = state.copy(
      byId: {...state.byId, id: t.copyWith(messages: [...t.messages, m], unread: state.open != id, time: 'now')},
      clearTyping: true,
    );
  }
}

final threadsProvider = NotifierProvider<ThreadsNotifier, Threads>(ThreadsNotifier.new);

// ---------------------------------------------------------------- island

/// The banner that drops from the top, like the Dynamic Island.
final class IslandNote {
  const IslandNote(this.text, {this.sub, this.image, this.success = false});
  final String text;
  final String? sub, image;
  final bool success;
}

class IslandNotifier extends Notifier<IslandNote?> {
  Timer? _t;
  @override
  IslandNote? build() {
    ref.onDispose(() => _t?.cancel());
    return null;
  }

  void show(IslandNote note, {Duration hold = const Duration(milliseconds: 2600)}) {
    _t?.cancel();
    state = note;
    _t = Timer(hold, () => state = null);
  }

  void hide() => state = null;
}

final islandProvider = NotifierProvider<IslandNotifier, IslandNote?>(IslandNotifier.new);

// ---------------------------------------------------------------- one-shot flags

class Flag extends Notifier<bool> {
  @override
  bool build() => false;
  void set(bool v) => state = v;
}

/// Set after sign-up: Discover shows the welcome sheet once.
final helloPendingProvider = NotifierProvider<Flag, bool>(Flag.new);
