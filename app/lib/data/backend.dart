import 'dart:async';
import 'dart:math';

import 'models.dart';
import 'seed.dart';

/// The seam where AWS Amplify plugs in later (the CMS has the same one).
///
/// Screens never talk to the network: they read Riverpod state, and the
/// notifiers call this. To go live, implement [Backend] with `amplify_flutter`
/// (Auth for the email code, API/Data for models, subscriptions for messages)
/// and return it from `backendProvider` in `state.dart`.
abstract interface class Backend {
  Future<void> sendCode(String email);
  Future<bool> verifyCode(String email, String code);
  Future<void> submitRequest(ConciergeRequest request, {String? note});
  Future<void> sendMessage(String threadId, Message message);
  Future<void> pay(String requestId, {required int amount, required bool deposit});
  Future<void> joinPlan(Plan plan);

  /// Replies from the concierge team, as they are written in the CMS inbox.
  Stream<(String threadId, Message message)> replies();
}

/// Runs the app on sample data, with Elena answering after a short pause.
final class DemoBackend implements Backend {
  final _replies = StreamController<(String, Message)>.broadcast();
  final _rnd = Random();
  final _used = <String, int>{};

  Future<void> _wait([int ms = 600]) => Future.delayed(Duration(milliseconds: ms));

  @override
  Future<void> sendCode(String email) => _wait(500);

  @override
  Future<bool> verifyCode(String email, String code) async {
    await _wait(700);
    return code.length == 6;
  }

  @override
  Future<void> submitRequest(ConciergeRequest request, {String? note}) => _wait(900);

  @override
  Future<void> sendMessage(String threadId, Message message) async {
    await _wait(200);
    final options = Seed.replies[threadId] ?? Seed.replies['elena']!;
    final i = (_used[threadId] ?? 0) % options.length;
    _used[threadId] = i + 1;
    Timer(Duration(milliseconds: 2200 + _rnd.nextInt(1200)), () {
      _replies.add((threadId, Message(id: 'r${DateTime.now().microsecondsSinceEpoch}', text: options[i])));
    });
  }

  @override
  Future<void> pay(String requestId, {required int amount, required bool deposit}) => _wait(1400);

  @override
  Future<void> joinPlan(Plan plan) => _wait(1200);

  @override
  Stream<(String, Message)> replies() => _replies.stream;
}
