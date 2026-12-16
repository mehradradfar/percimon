import 'dart:async';

import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lottie/lottie.dart';

import '../core/theme.dart';
import '../data/seed.dart';
import '../state/state.dart';
import '../ui/hex.dart';
import '../ui/motion.dart';
import '../ui/sheets.dart';
import '../ui/widgets.dart';

// ---------------------------------------------------------------- 1.0 splash

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});
  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this);
  bool _left = false;

  void _next() {
    if (_left || !mounted) return;
    _left = true;
    context.go('/welcome');
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: _next,
        child: CupertinoPageScaffold(
          backgroundColor: P.bg,
          child: Stack(children: [
            Center(
              child: SizedBox(
                width: 220,
                height: 220,
                child: Lottie.asset(
                  'assets/lottie/splash.json',
                  controller: _c,
                  onLoaded: (comp) {
                    _c.duration = comp.duration;
                    _c.forward().whenComplete(() => Future.delayed(const Duration(milliseconds: 250), _next));
                  },
                  errorBuilder: (_, _, _) {
                    Timer(const Duration(milliseconds: 1200), _next);
                    return const _MarkBuild();
                  },
                ),
              ),
            ),
            Positioned(left: 0, right: 0, bottom: 48, child: Text('Tap to skip', textAlign: TextAlign.center, style: T.footnote.copyWith(color: P.ink3))),
          ]),
        ),
      );
}

/// Fallback splash: the mark builds hexagon by hexagon.
class _MarkBuild extends StatelessWidget {
  const _MarkBuild();
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: const Duration(milliseconds: 1100),
        builder: (_, t, _) => Center(child: PersimonMark(size: 96, progress: t)),
      );
}

// ---------------------------------------------------------------- 1.1 welcome

class WelcomeScreen extends ConsumerStatefulWidget {
  const WelcomeScreen({super.key});
  @override
  ConsumerState<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends ConsumerState<WelcomeScreen> with SingleTickerProviderStateMixin {
  late final _drift = AnimationController(vsync: this, duration: const Duration(seconds: 18))..repeat(reverse: true);

  @override
  void dispose() {
    _drift.dispose();
    super.dispose();
  }

  Future<void> _sso(String provider) async {
    await hud(context, task: () => Future.delayed(const Duration(milliseconds: 1100)), done: 'Signed in');
    if (!mounted) return;
    ref.read(memberProvider.notifier).setEmail(provider == 'Apple' ? 'nadia@icloud.com' : 'nadia@gmail.com');
    await context.push('/setup');
  }

  @override
  Widget build(BuildContext context) {
    final pad = MediaQuery.paddingOf(context);
    final apple = defaultTargetPlatform == TargetPlatform.iOS || defaultTargetPlatform == TargetPlatform.macOS;
    Widget step(int i, Widget child) => Reveal(delay: Duration(milliseconds: 250 + i * 90), offset: 18, child: child);
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemBars.onPhoto,
      child: CupertinoPageScaffold(
      backgroundColor: P.ink,
      child: Stack(fit: StackFit.expand, children: [
        AnimatedBuilder(
          animation: _drift,
          builder: (_, child) => Transform.scale(scale: 1.08 + 0.08 * Curves.easeInOut.transform(_drift.value), alignment: const Alignment(0.2, -0.4), child: child),
          child: Image.asset('assets/images/villa.jpg', fit: BoxFit.cover),
        ),
        const DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x59000000), Color(0x00000000), Color(0xB3000000), Color(0xF2000000)], stops: [0, 0.3, 0.62, 1]),
          ),
        ),
        Padding(
          padding: EdgeInsets.fromLTRB(24, pad.top + 18, 24, pad.bottom + 16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            step(0, Row(children: [
              const PersimonMark(size: 26, c0: Color(0xB3FFFFFF), c1: P.bg),
              const SizedBox(width: 9),
              Text('Persimon', style: T.headline.copyWith(color: P.bg, letterSpacing: 0.2)),
            ])),
            const Spacer(),
            step(1, Text('Everything,\narranged.', style: T.largeTitle.copyWith(color: P.bg, fontSize: 44, height: 1.04, letterSpacing: -1.6))),
            const SizedBox(height: 12),
            step(2, Text('A private concierge for rare pieces, remarkable stays and the table everyone wants.', style: T.body.copyWith(color: const Color(0xD9FFFFFF)))),
            const SizedBox(height: 28),
            step(3, _AuthButton(label: 'Continue with Apple', bg: P.bg, fg: P.ink, glyph: apple ? const Text('\uF8FF', style: TextStyle(fontSize: 20, color: P.ink, fontFamilyFallback: ['.AppleSystemUIFont', 'SF Pro Text'])) : const Icon(CupertinoIcons.device_phone_portrait, size: 19, color: P.ink), onTap: () => _sso('Apple'))),
            const SizedBox(height: 10),
            step(4, _AuthButton(label: 'Continue with Google', bg: const Color(0x2EFFFFFF), fg: P.bg, glyph: Text('G', style: T.headline.copyWith(color: P.bg, fontWeight: FontWeight.w700)), onTap: () => _sso('Google'))),
            const SizedBox(height: 10),
            step(5, _AuthButton(label: 'Continue with Email', bg: const Color(0x00FFFFFF), fg: P.bg, border: true, glyph: const Icon(CupertinoIcons.envelope, size: 20, color: P.bg), onTap: () => context.push('/email'))),
            const SizedBox(height: 16),
            step(6, Text("New or returning, it's the same step. By continuing you agree to the Terms and Privacy Policy.", textAlign: TextAlign.center, style: T.caption.copyWith(color: const Color(0x99FFFFFF)))),
          ]),
        ),
      ]),
      ),
    );
  }
}

class _AuthButton extends StatelessWidget {
  const _AuthButton({required this.label, required this.bg, required this.fg, required this.glyph, required this.onTap, this.border = false});
  final String label;
  final Color bg, fg;
  final Widget glyph;
  final VoidCallback onTap;
  final bool border;
  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        semantics: label,
        child: Container(
          height: 54,
          decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(27), border: border ? Border.all(color: const Color(0x66FFFFFF)) : null),
          child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [glyph, const SizedBox(width: 10), Text(label, style: T.headline.copyWith(color: fg))]),
        ),
      );
}

/// Pages in the sign-up flow: back button, big title, lead, content, bottom button.
class _FlowPage extends StatelessWidget {
  const _FlowPage({required this.title, required this.lead, required this.children, this.bottom, this.trailing});
  final String title;
  final Widget lead;
  final List<Widget> children;
  final Widget? bottom, trailing;

  @override
  Widget build(BuildContext context) {
    final pad = MediaQuery.paddingOf(context);
    return CupertinoPageScaffold(
      backgroundColor: P.bg,
      child: Column(children: [
        Padding(
          padding: EdgeInsets.fromLTRB(12, pad.top + 6, 12, 0),
          child: Row(children: [GlassButton(CupertinoIcons.chevron_back, label: 'Back', onTap: () => context.canPop() ? context.pop() : context.go('/welcome')), const Spacer(), ?trailing]),
        ),
        Expanded(
          child: ListView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(0, 18, 0, 24),
            children: [
              Padding(padding: const EdgeInsets.symmetric(horizontal: 24), child: Reveal(child: Text(title, style: T.title1.copyWith(fontSize: 32, letterSpacing: -0.9)))),
              Padding(padding: const EdgeInsets.fromLTRB(24, 8, 24, 0), child: Reveal(delay: const Duration(milliseconds: 60), child: DefaultTextStyle(style: T.body.copyWith(color: P.ink2), child: lead))),
              ...children,
            ],
          ),
        ),
        if (bottom != null) Padding(padding: EdgeInsets.fromLTRB(20, 8, 20, pad.bottom + 12), child: bottom),
      ]),
    );
  }
}

// ---------------------------------------------------------------- 1.2 email

class EmailScreen extends ConsumerStatefulWidget {
  const EmailScreen({super.key});
  @override
  ConsumerState<EmailScreen> createState() => _EmailScreenState();
}

class _EmailScreenState extends ConsumerState<EmailScreen> {
  late final _c = TextEditingController(text: ref.read(memberProvider).email);
  var _state = BtnState.idle;
  int _shake = 0;

  bool get _valid => RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(_c.text.trim());

  Future<void> _send() async {
    if (!_valid) {
      setState(() => _shake++);
      return;
    }
    setState(() => _state = BtnState.busy);
    ref.read(memberProvider.notifier).setEmail(_c.text);
    await ref.read(backendProvider).sendCode(_c.text);
    if (!mounted) return;
    setState(() => _state = BtnState.idle);
    await context.push('/code');
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => _FlowPage(
        title: "What's your email?",
        lead: const Text("We'll send a one-time code. There's no password to remember."),
        bottom: PButton('Continue', state: _state, onTap: _valid ? _send : null),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 28, 20, 0),
            child: Shake(
              trigger: _shake,
              child: CupertinoTextField(
                controller: _c,
                autofocus: true,
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                textInputAction: TextInputAction.go,
                onSubmitted: (_) => _send(),
                onChanged: (_) => setState(() {}),
                placeholder: 'name@email.com',
                style: T.body.copyWith(fontSize: 19),
                placeholderStyle: T.body.copyWith(fontSize: 19, color: P.ink3),
                cursorColor: P.tint,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 15),
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: _c.text.isEmpty ? P.lineStrong : P.tint, width: _c.text.isEmpty ? 1 : 1.5)),
              ),
            ),
          ),
        ],
      );
}

// ---------------------------------------------------------------- 1.3 code

class CodeScreen extends ConsumerStatefulWidget {
  const CodeScreen({super.key});
  @override
  ConsumerState<CodeScreen> createState() => _CodeScreenState();
}

class _CodeScreenState extends ConsumerState<CodeScreen> {
  final _c = TextEditingController();
  final _focus = FocusNode();
  Timer? _timer;
  int _left = 30, _shake = 0;
  bool _checking = false, _ok = false;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) => setState(() => _left = (_left - 1).clamp(0, 99)));
    _focus.requestFocus();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _c.dispose();
    _focus.dispose();
    super.dispose();
  }

  String get _masked {
    final e = ref.read(memberProvider).email;
    if (!e.contains('@')) return 'n•••@email.com';
    final parts = e.split('@');
    return '${parts.first.isEmpty ? '' : parts.first[0]}•••@${parts.last}';
  }

  Future<void> _autofill() async {
    const code = '482915';
    for (var i = 1; i <= 6; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 70));
      if (!mounted) return;
      _c.text = code.substring(0, i);
      unawaited(_changed(_c.text));
    }
  }

  Future<void> _changed(String v) async {
    setState(() {});
    if (v.length < 6 || _checking) return;
    setState(() => _checking = true);
    final ok = await ref.read(backendProvider).verifyCode(ref.read(memberProvider).email, v);
    if (!mounted) return;
    if (!ok) {
      setState(() {
        _checking = false;
        _shake++;
        _c.clear();
      });
      return;
    }
    await HapticFeedback.mediumImpact();
    setState(() => _ok = true);
    await Future<void>.delayed(const Duration(milliseconds: 650));
    if (mounted) unawaited(context.push('/setup'));
  }

  @override
  Widget build(BuildContext context) {
    final digits = _c.text;
    return _FlowPage(
      title: 'Enter the code',
      lead: Wrap(crossAxisAlignment: WrapCrossAlignment.center, children: [
        Text('Sent to $_masked. '),
        GestureDetector(onTap: () => context.pop(), child: Text('Change', style: T.body.copyWith(color: P.tint))),
      ]),
      children: [
        const SizedBox(height: 30),
        Shake(
          trigger: _shake,
          child: GestureDetector(
            onTap: _focus.requestFocus,
            child: Stack(children: [
              // the real field is invisible: it brings the keyboard and one-time-code autofill
              Opacity(
                opacity: 0,
                child: SizedBox(
                  height: 60,
                  child: CupertinoTextField(controller: _c, focusNode: _focus, keyboardType: TextInputType.number, autofillHints: const [AutofillHints.oneTimeCode], maxLength: 6, onChanged: _changed),
                ),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(children: [
                  for (var i = 0; i < 6; i++) ...[
                    if (i == 3) Container(width: 12, height: 2, margin: const EdgeInsets.symmetric(horizontal: 6), color: P.ink3),
                    Expanded(child: _Digit(char: i < digits.length ? digits[i] : null, active: i == digits.length && !_checking, ok: _ok)),
                    if (i != 2 && i != 5) const SizedBox(width: 8),
                  ],
                ]),
              ),
            ]),
          ),
        ),
        const SizedBox(height: 18),
        Center(
          child: AnimatedSwitcher(
            duration: M.base,
            child: _ok
                ? Row(key: const ValueKey('ok'), mainAxisSize: MainAxisSize.min, children: [const Icon(CupertinoIcons.checkmark_seal_fill, color: P.green, size: 18), const SizedBox(width: 6), Text('Verified', style: T.subhead.copyWith(color: P.green, fontWeight: FontWeight.w600))])
                : _checking
                    ? const CupertinoActivityIndicator(key: ValueKey('busy'))
                    : Pressable(
                        key: const ValueKey('suggest'),
                        onTap: _autofill,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                          decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), border: Border.all(color: P.lineStrong)),
                          child: Row(mainAxisSize: MainAxisSize.min, children: [
                            const Icon(CupertinoIcons.envelope, size: 17, color: P.ink2),
                            const SizedBox(width: 7),
                            Text('From Mail ', style: T.subhead.copyWith(color: P.ink2)),
                            Text('482 915', style: T.subhead.copyWith(fontWeight: FontWeight.w700)),
                          ]),
                        ),
                      ),
          ),
        ),
        const SizedBox(height: 22),
        Center(
          child: _left > 0
              ? Text('Resend code in 0:${_left.toString().padLeft(2, '0')}', style: T.footnote)
              : CupertinoButton(onPressed: () => setState(() => _left = 30), child: Text('Resend code', style: T.subhead.copyWith(color: P.tint))),
        ),
      ],
    );
  }
}

class _Digit extends StatelessWidget {
  const _Digit({required this.char, required this.active, required this.ok});
  final String? char;
  final bool active, ok;
  @override
  Widget build(BuildContext context) => AnimatedContainer(
        duration: M.base,
        curve: M.ios,
        height: 60,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: ok ? P.green : (active ? P.tint : P.lineStrong), width: active || ok ? 1.6 : 1),
        ),
        alignment: Alignment.center,
        child: AnimatedSwitcher(
          duration: M.base,
          transitionBuilder: (c, a) => ScaleTransition(scale: CurvedAnimation(parent: a, curve: M.overshoot), child: FadeTransition(opacity: a, child: c)),
          child: Text(char ?? '', key: ValueKey(char), style: T.title1.copyWith(color: ok ? P.green : P.ink)),
        ),
      );
}

// ---------------------------------------------------------------- 1.4 make it yours, 1.5 location

class SetupScreen extends ConsumerStatefulWidget {
  const SetupScreen({super.key});
  @override
  ConsumerState<SetupScreen> createState() => _SetupScreenState();
}

class _SetupScreenState extends ConsumerState<SetupScreen> {
  final _name = TextEditingController();

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  Future<void> _finish() async {
    final member = ref.read(memberProvider.notifier);
    if (_name.text.trim().isNotEmpty) member.setName(_name.text);
    final allow = await _askLocation(context);
    ref.read(locationProvider.notifier).answer(allow: allow);
    member.finishSetup();
    ref.read(sessionProvider.notifier).signIn();
    // Discover greets the new member with the welcome sheet once it lands
    ref.read(helloPendingProvider.notifier).set(true);
    if (mounted) context.go('/discover');
  }

  @override
  Widget build(BuildContext context) {
    final interests = ref.watch(memberProvider.select((m) => m.interests));
    return _FlowPage(
      title: 'Make it yours',
      lead: const Text('Two quick things so Elena can tailor what you see.'),
      trailing: CupertinoButton(onPressed: _finish, child: Text('Skip', style: T.body.copyWith(color: P.tint))),
      bottom: PButton('Continue', onTap: _finish),
      children: [
        Padding(padding: const EdgeInsets.fromLTRB(24, 30, 24, 8), child: Text('What should we call you?', style: T.headline)),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: CupertinoTextField(
            controller: _name,
            placeholder: 'First name',
            autofillHints: const [AutofillHints.givenName],
            textCapitalization: TextCapitalization.words,
            style: T.body,
            placeholderStyle: T.body.copyWith(color: P.ink3),
            cursorColor: P.tint,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: P.lineStrong)),
          ),
        ),
        Padding(padding: const EdgeInsets.fromLTRB(24, 30, 24, 12), child: Text('What are you into?', style: T.headline)),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Wrap(spacing: 8, runSpacing: 10, children: [
            for (final (i, t) in Seed.interests.indexed)
              Reveal(delay: Reveal.step(i, ms: 30), child: PChip(t, selected: interests.contains(t), onTap: () => ref.read(memberProvider.notifier).toggleInterest(t))),
          ]),
        ),
      ],
    );
  }
}

/// The iOS location permission prompt, so Discover can show what's near.
Future<bool> _askLocation(BuildContext context) async {
  final r = await showCupertinoDialog<bool>(
    context: context,
    builder: (context) => CupertinoAlertDialog(
      title: const Text('Allow “Persimon” to use your location?'),
      content: const Padding(padding: EdgeInsets.only(top: 4), child: Text('Persimon shows experiences and services near you, like a chef\'s table tonight or a chauffeur from the airport.')),
      actions: [
        CupertinoDialogAction(onPressed: () => Navigator.pop(context, true), child: const Text('Allow Once')),
        CupertinoDialogAction(isDefaultAction: true, onPressed: () => Navigator.pop(context, true), child: const Text('Allow While Using App')),
        CupertinoDialogAction(onPressed: () => Navigator.pop(context, false), child: const Text("Don't Allow")),
      ],
    ),
  );
  return r ?? false;
}

// ---------------------------------------------------------------- 1.6 welcome sheet

class HelloSheet extends ConsumerWidget {
  const HelloSheet({super.key, required this.scroll});
  final ScrollController scroll;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final name = ref.watch(memberProvider.select((m) => m.firstName));
    const features = [
      (CupertinoIcons.sparkles, 'Browse the collection', 'Watches, stays and experiences, picked every week.'),
      (CupertinoIcons.chat_bubble_2, 'Ask for anything', 'Describe it. Elena finds it, quotes it and handles the rest.'),
      (CupertinoIcons.checkmark_rectangle, 'Track every request', 'Quotes, payment and delivery, all in one place.'),
    ];
    return SheetScaffold(
      scroll: scroll,
      bottom: PButton('Continue', onTap: () => Navigator.pop(context)),
      children: [
        const SizedBox(height: 10),
        Center(
          child: Reveal(
            child: Container(
              padding: const EdgeInsets.all(3),
              decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: P.gold.withValues(alpha: 0.5), width: 1.5)),
              child: ClipOval(child: Image.asset('assets/images/concierge.jpg', width: 84, height: 84, fit: BoxFit.cover)),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(30, 20, 30, 30),
          child: Reveal(delay: const Duration(milliseconds: 80), child: Text('Welcome to Persimon, $name', textAlign: TextAlign.center, style: T.title1)),
        ),
        for (final (i, (icon, title, text)) in features.indexed)
          Reveal(
            delay: Duration(milliseconds: 200 + i * 110),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(34, 0, 34, 24),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Icon(icon, size: 30, color: P.tint),
                const SizedBox(width: 18),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(title, style: T.headline), const SizedBox(height: 2), Text(text, style: T.subhead.copyWith(color: P.ink2))])),
              ]),
            ),
          ),
      ],
    );
  }
}
