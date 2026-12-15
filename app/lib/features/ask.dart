import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/theme.dart';
import '../data/seed.dart';
import '../state/state.dart';
import '../ui/motion.dart';
import '../ui/sheets.dart';
import '../ui/shell.dart';
import '../ui/widgets.dart';

/// 3.1 New request: describe anything, Elena takes it from there.
Future<void> openAsk(BuildContext context, {String? text}) => showSheet<void>(context, (context, scroll) => AskSheet(scroll: scroll, text: text));

class AskSheet extends ConsumerStatefulWidget {
  const AskSheet({super.key, required this.scroll, this.text});
  final ScrollController scroll;
  final String? text;
  @override
  ConsumerState<AskSheet> createState() => _AskSheetState();
}

class _AskSheetState extends ConsumerState<AskSheet> {
  late final _c = TextEditingController(text: widget.text ?? '');
  final _picks = {'category': 'Anything', 'budget': 'Flexible', 'when': 'Flexible', 'where': 'Frankfurt'};
  bool _sending = false;

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final text = _c.text.trim();
    if (text.isEmpty || _sending) return;
    setState(() => _sending = true);
    final cat = _picks['category']!;
    await ref.read(requestsProvider.notifier).submit(
          title: text.length > 42 ? '${text.substring(0, 40)}…' : text,
          kind: cat == 'Anything' ? 'Request' : cat,
          image: 'concierge',
          note: text,
        );
    if (!mounted) return;
    await HapticFeedback.mediumImpact();
    if (!mounted) return;
    Navigator.pop(context);
    ref.island('Sent to Elena', sub: 'She usually replies within 15 minutes', image: 'assets/images/concierge.jpg');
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
    final plan = ref.watch(memberProvider.select((m) => m.plan));
    final ready = _c.text.trim().isNotEmpty;
    return SheetScaffold(
      scroll: widget.scroll,
      title: 'New Request',
      leading: HeaderButton('Cancel', onTap: () => Navigator.pop(context)),
      trailing: _sending ? const CupertinoActivityIndicator() : HeaderButton('Send', bold: true, onTap: ready ? _send : null),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: CupertinoTextField(
            controller: _c,
            autofocus: true,
            minLines: 5,
            maxLines: 8,
            onChanged: (_) => setState(() {}),
            placeholder: 'What can Elena arrange for you?',
            placeholderStyle: T.body.copyWith(color: P.ink3, fontSize: 19),
            style: T.body.copyWith(fontSize: 19),
            cursorColor: P.tint,
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), border: Border.all(color: ready ? P.tint : P.lineStrong, width: ready ? 1.4 : 1)),
          ),
        ),
        SizedBox(
          height: 44,
          child: ListView(scrollDirection: Axis.horizontal, physics: const BouncingScrollPhysics(), padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 5), children: [
            for (final (i, t) in ['A table for tonight', 'A weekend away', 'A gift for someone', 'A car to the airport'].indexed)
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: Reveal(delay: Reveal.step(i, ms: 60), child: PChip(t, onTap: () => setState(() => _c.text = '$t, ')))),
          ]),
        ),
        Group(
          footer: plan != null ? 'As a ${plan.label} member, you get priority replies from Elena.' : 'Elena usually replies within 15 minutes.',
          children: [
            _row('category', 'Category', CupertinoIcons.sparkles),
            _row('budget', 'Budget', CupertinoIcons.creditcard),
            _row('when', 'When', CupertinoIcons.calendar),
            _row('where', 'Where', CupertinoIcons.location),
          ],
        ),
      ],
    );
  }
}
