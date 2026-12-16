import 'dart:ui' show ImageFilter;

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/format.dart';
import '../core/theme.dart';
import '../data/models.dart';
import '../state/state.dart';
import '../ui/motion.dart';
import '../ui/scaffolds.dart';
import '../ui/shell.dart';
import '../ui/widgets.dart';
import 'ask.dart';

// ---------------------------------------------------------------- 5.1 messages

class InboxScreen extends ConsumerWidget {
  const InboxScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final threads = ref.watch(threadsProvider);
    final plan = ref.watch(memberProvider.select((m) => m.plan));
    return LargeTitlePage(
      title: 'Messages',
      eyebrow: TierEyebrow(plan: plan),
      actions: [GlassButton(CupertinoIcons.square_pencil, label: 'New request', onTap: () => openAsk(context))],
      slivers: [
        SliverList.list(children: [
          const Padding(padding: EdgeInsets.fromLTRB(20, 12, 20, 8), child: SearchPill(placeholder: 'Search')),
          for (final (i, t) in threads.list.indexed)
            Reveal(
              delay: Reveal.step(i),
              child: _ThreadCell(
                thread: t,
                typing: threads.typing == t.id,
                name: t.id == 'elena' ? (plan != null ? 'Elena · ${plan.label} concierge' : 'Elena · Concierge') : t.title,
                gold: t.id == 'elena' && plan != null,
              ),
            ),
        ]),
      ],
    );
  }
}

class _ThreadCell extends StatelessWidget {
  const _ThreadCell({required this.thread, required this.typing, required this.name, required this.gold});
  final Thread thread;
  final bool typing, gold;
  final String name;

  @override
  Widget build(BuildContext context) {
    final last = thread.last;
    final preview = typing ? 'Elena is typing…' : (last == null ? '' : '${last.mine ? 'You: ' : ''}${last.text}');
    return Pressable(
      onTap: () => context.push('/conversation/${thread.id}'),
      scale: 0.985,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(8, 10, 20, 10),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(
            width: 14,
            height: 54,
            child: Center(
              child: AnimatedScale(
                scale: thread.unread ? 1 : 0,
                duration: M.base,
                curve: M.overshoot,
                child: Container(width: 9, height: 9, decoration: const BoxDecoration(color: P.tint2, shape: BoxShape.circle)),
              ),
            ),
          ),
          const SizedBox(width: 4),
          ClipRRect(borderRadius: BorderRadius.circular(thread.id == 'elena' ? 27 : 12), child: Image.asset(thread.asset, width: 54, height: 54, fit: BoxFit.cover)),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(
                  child: Text.rich(
                    TextSpan(children: [
                      if (gold) ...[const TextSpan(text: 'Elena · '), TextSpan(text: name.replaceFirst('Elena · ', ''), style: const TextStyle(color: P.gold, fontWeight: FontWeight.w600))] else TextSpan(text: name),
                    ]),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: T.headline.copyWith(fontSize: 16, fontWeight: thread.unread ? FontWeight.w700 : FontWeight.w600),
                  ),
                ),
                Text(typing ? 'now' : thread.time, style: T.footnote),
                const SizedBox(width: 4),
                const Icon(CupertinoIcons.chevron_forward, size: 13, color: P.ink3),
              ]),
              const SizedBox(height: 2),
              AnimatedSwitcher(
                duration: M.quick,
                child: Text(preview, key: ValueKey(preview), maxLines: 2, overflow: TextOverflow.ellipsis, style: T.subhead.copyWith(color: typing ? P.tint : (thread.unread ? P.ink : P.ink2))),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}

// ---------------------------------------------------------------- 5.2 conversation

class ConversationScreen extends ConsumerStatefulWidget {
  const ConversationScreen({super.key, required this.id});
  final String id;
  @override
  ConsumerState<ConversationScreen> createState() => _ConversationScreenState();
}

class _ConversationScreenState extends ConsumerState<ConversationScreen> {
  final _scroll = ScrollController();
  final _text = TextEditingController();
  late final ThreadsNotifier _threads;
  /// Messages already there when the chat opened don't animate; new ones spring in.
  late final Set<String> _initial = {...?ref.read(threadsProvider).byId[widget.id]?.messages.map((m) => m.id)};

  @override
  void initState() {
    super.initState();
    _threads = ref.read(threadsProvider.notifier);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _threads.open(widget.id);
      if (_scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
    });
  }

  @override
  void dispose() {
    final threads = _threads;
    Future.microtask(threads.close);
    _scroll.dispose();
    _text.dispose();
    super.dispose();
  }

  void _toBottom() => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (_scroll.hasClients) _scroll.animateTo(_scroll.position.maxScrollExtent, duration: M.base, curve: M.ios);
      });

  void _send([String? quick]) {
    final t = quick ?? _text.text;
    if (t.trim().isEmpty) return;
    HapticFeedback.lightImpact();
    _threads.send(widget.id, t);
    _text.clear();
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(threadsProvider);
    final t = state.byId[widget.id];
    if (t == null) return const CupertinoPageScaffold(child: SizedBox());
    final plan = ref.watch(memberProvider.select((m) => m.plan));
    final typing = state.typing == widget.id;
    ref.listen(threadsProvider.select((s) => (s.byId[widget.id]?.messages.length ?? 0, s.typing)), (_, _) => _toBottom());
    final top = MediaQuery.paddingOf(context).top;
    final bottom = MediaQuery.paddingOf(context).bottom;

    final items = <Widget>[
      if (plan != null)
        Center(
          child: Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Text('◆ ${plan.label.toUpperCase()} PRIORITY LINE', style: T.eyebrow),
          ),
        ),
      if (t.context != null)
        Center(
          child: Container(
            margin: const EdgeInsets.only(bottom: 4),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(12), border: Border.all(color: P.line)),
            child: Text(t.context!, style: T.footnote),
          ),
        ),
    ];
    for (var i = 0; i < t.messages.length; i++) {
      final m = t.messages[i];
      final next = i + 1 < t.messages.length ? t.messages[i + 1] : null;
      final prev = i > 0 ? t.messages[i - 1] : null;
      if (m.stamp != null) {
        final parts = m.stamp!.split(' ');
        items.add(Padding(
          padding: const EdgeInsets.only(top: 14, bottom: 8),
          child: Center(child: Text.rich(TextSpan(style: T.caption, children: [TextSpan(text: parts.first, style: const TextStyle(fontWeight: FontWeight.w600)), TextSpan(text: ' ${parts.skip(1).join(' ')}')]))),
        ));
      }
      final tail = next == null || next.mine != m.mine || next.quote != null || next.stamp != null;
      final gap = prev != null && prev.mine != m.mine;
      final w = m.quote != null ? _QuoteBubble(m.quote!) : _Bubble(m, tail: tail);
      items.add(Padding(
        key: ValueKey(m.id),
        padding: EdgeInsets.only(top: gap ? 10 : 3),
        child: _initial.contains(m.id) ? w : _Arrive(mine: m.mine, child: w),
      ));
    }
    if (t.messages.isNotEmpty && t.messages.last.mine && !typing) {
      items.add(Align(alignment: Alignment.centerRight, child: Padding(padding: const EdgeInsets.only(top: 3, right: 4), child: Text('Delivered', style: T.caption))));
    }
    if (typing) {
      items.add(Padding(
        padding: const EdgeInsets.only(top: 10),
        child: Align(
          alignment: Alignment.centerLeft,
          child: _Arrive(
            mine: false,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), border: Border.all(color: P.lineStrong)),
              child: const TypingDots(),
            ),
          ),
        ),
      ));
    }

    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Column(children: [
        // header: back, Elena, call
        ClipRect(
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
            child: Container(
              padding: EdgeInsets.fromLTRB(12, top + 4, 12, 8),
              decoration: const BoxDecoration(color: Color(0xEBFFFFFF), border: Border(bottom: BorderSide(color: P.line, width: 0.5))),
              child: Row(children: [
                GlassButton(CupertinoIcons.chevron_back, label: 'Back', onTap: () => context.pop()),
                Expanded(
                  child: Column(children: [
                    ClipOval(child: Image.asset('assets/images/concierge.jpg', width: 40, height: 40, fit: BoxFit.cover)),
                    const SizedBox(height: 3),
                    Row(mainAxisSize: MainAxisSize.min, children: [Text('Elena', style: T.caption.copyWith(color: P.ink, fontWeight: FontWeight.w600)), const Icon(CupertinoIcons.chevron_forward, size: 10, color: P.ink3)]),
                  ]),
                ),
                GlassButton(CupertinoIcons.phone, label: 'Call Elena', onTap: () => ref.island('Calling Elena…', image: 'assets/images/concierge.jpg', sub: 'Your concierge line')),
              ]),
            ),
          ),
        ),
        Expanded(
          child: GestureDetector(
            onTap: () => FocusScope.of(context).unfocus(),
            child: ListView(controller: _scroll, physics: const BouncingScrollPhysics(), padding: const EdgeInsets.fromLTRB(14, 14, 14, 14), children: items),
          ),
        ),
        // quick replies + composer
        if (t.quick.isNotEmpty)
          SizedBox(
            height: 44,
            child: ListView(scrollDirection: Axis.horizontal, physics: const BouncingScrollPhysics(), padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5), children: [
              for (final q in t.quick) Padding(padding: const EdgeInsets.only(right: 8), child: PChip(q, onTap: () => _send(q))),
            ]),
          ),
        Padding(
          padding: EdgeInsets.fromLTRB(12, 6, 12, bottom > 0 ? bottom : 10),
          child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
            GlassButton(CupertinoIcons.plus, label: 'Attach', size: 38, onTap: () => ref.island('Photos and files', sub: 'Arrive with the backend')),
            const SizedBox(width: 8),
            Expanded(
              child: Container(
                constraints: const BoxConstraints(minHeight: 40),
                padding: const EdgeInsets.only(left: 14, right: 4),
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), border: Border.all(color: P.lineStrong)),
                child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                  Expanded(
                    child: CupertinoTextField(
                      controller: _text,
                      minLines: 1,
                      maxLines: 5,
                      onChanged: (_) => setState(() {}),
                      onSubmitted: (_) => _send(),
                      textInputAction: TextInputAction.send,
                      placeholder: 'Message',
                      placeholderStyle: T.body.copyWith(color: P.ink3),
                      style: T.body,
                      cursorColor: P.tint,
                      padding: const EdgeInsets.symmetric(vertical: 9),
                      decoration: null,
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: AnimatedScale(
                      scale: _text.text.trim().isEmpty ? 0 : 1,
                      duration: M.base,
                      curve: M.overshoot,
                      child: Pressable(
                        onTap: _send,
                        scale: 0.85,
                        semantics: 'Send',
                        child: Container(width: 32, height: 32, decoration: const BoxDecoration(color: P.tint, shape: BoxShape.circle), child: const Icon(CupertinoIcons.arrow_up, size: 18, color: P.bg)),
                      ),
                    ),
                  ),
                ]),
              ),
            ),
          ]),
        ),
      ]),
    );
  }
}

/// New messages spring in from their side.
class _Arrive extends StatelessWidget {
  const _Arrive({required this.mine, required this.child});
  final bool mine;
  final Widget child;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: M.d(context, const Duration(milliseconds: 480)),
        curve: M.overshoot,
        builder: (_, v, child) => Opacity(
          opacity: v.clamp(0, 1),
          child: Transform.translate(
            offset: Offset((mine ? 24 : -24) * (1 - v), 10 * (1 - v)),
            child: Transform.scale(scale: 0.92 + 0.08 * v, alignment: mine ? Alignment.bottomRight : Alignment.bottomLeft, child: child),
          ),
        ),
        child: child,
      );
}

class _Bubble extends StatelessWidget {
  const _Bubble(this.m, {required this.tail});
  final Message m;
  final bool tail;
  @override
  Widget build(BuildContext context) {
    const r = Radius.circular(20), small = Radius.circular(6);
    return Align(
      alignment: m.mine ? Alignment.centerRight : Alignment.centerLeft,
      child: ConstrainedBox(
        constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.76),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
          decoration: BoxDecoration(
            color: m.mine ? P.tint : null,
            border: m.mine ? null : Border.all(color: P.lineStrong),
            borderRadius: BorderRadius.only(topLeft: r, topRight: r, bottomLeft: !m.mine && tail ? small : r, bottomRight: m.mine && tail ? small : r),
          ),
          child: Text(m.text, style: T.body.copyWith(color: m.mine ? P.bg : P.ink)),
        ),
      ),
    );
  }
}

class _QuoteBubble extends StatelessWidget {
  const _QuoteBubble(this.q);
  final Quote q;
  @override
  Widget build(BuildContext context) => Align(
        alignment: Alignment.centerLeft,
        child: Pressable(
          onTap: () => context.push('/request/${q.requestId}'),
          scale: 0.98,
          child: Container(
            width: 260,
            margin: const EdgeInsets.only(top: 4),
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), border: Border.all(color: P.lineStrong)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Image.asset('assets/images/watch-steel.jpg', height: 140, width: 260, fit: BoxFit.cover),
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 10, 14, 14),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('Quote · ${q.title}', style: T.footnote),
                  Text(eur(q.amount), style: T.title2),
                  Text('Insured delivery included', style: T.footnote),
                  const SizedBox(height: 6),
                  Text('View Quote', style: T.subhead.copyWith(color: P.tint, fontWeight: FontWeight.w600)),
                ]),
              ),
            ]),
          ),
        ),
      );
}
