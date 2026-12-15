import 'package:cupertino_ui/cupertino_ui.dart';

/// The app's data model. It mirrors `cms/src/lib/data/types.ts`, which is
/// shaped like the future AWS Amplify Gen 2 models: string ids, relations by id.

enum Plan {
  gold('Gold', 1000, [Color(0xFFF1E3BF), Color(0xFFB48D47)], Color(0xFF3D2A0C), [Color(0xFFEBD9AE), Color(0xFFA27C38)]),
  platinum('Platinum', 3000, [Color(0xFF77838F), Color(0xFF262D35)], Color(0xFFF3F6F8), [Color(0xFF8794A1), Color(0xFF2C343D)]),
  black('Black', 10000, [Color(0xFF2E2E30), Color(0xFF0B0B0C)], Color(0xFFEFE3C6), [Color(0xFF3A3A3C), Color(0xFF0B0B0C)]);

  const Plan(this.label, this.priceYearly, this.card, this.ink, this.hex);
  final String label;
  final int priceYearly; // USD
  final List<Color> card; // plan card gradient
  final Color ink; // text on the card
  final List<Color> hex; // hexagon avatar gradient

  Plan? get next => index < Plan.values.length - 1 ? Plan.values[index + 1] : null;
  bool operator >(Plan other) => index > other.index;
  String get price => '\$${priceYearly.toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',')}';
}

enum ItemKind { product, service, event }

final class CatalogItem {
  const CatalogItem({
    required this.id,
    required this.kind,
    required this.name,
    required this.image,
    required this.priceLabel,
    this.price = 0,
    this.brand,
    this.category,
    this.location,
    this.meta,
    this.blurb = '',
    this.tags = const [],
    this.specs = const [],
    this.includes = const [],
    this.unit = 'Guests',
    this.defaultQty = 2,
    this.access,
  });

  final String id;
  final ItemKind kind;
  final String name;
  final String image; // asset name in assets/images
  final String priceLabel;
  final int price; // EUR, 0 = on request or included
  final String? brand; // products
  final String? category; // services: Dining, Stay…
  final String? location;
  final String? meta;
  final String blurb;
  final List<String> tags;
  final List<(String, String)> specs;
  final List<String> includes;
  final String unit;
  final int defaultQty;
  final Plan? access; // null = every plan

  String get asset => 'assets/images/$image.jpg';
  String get eyebrow => brand ?? '${category ?? 'Event'} · $location';
}

/// Where a request stands, in the four steps members see.
enum Stage { requested, quoted, paid, delivered }

enum Tone { tint, orange, green, muted }

final class ConciergeRequest {
  const ConciergeRequest({
    required this.id,
    required this.ref,
    required this.title,
    required this.kind,
    required this.image,
    required this.step,
    required this.label,
    required this.sub,
    required this.tone,
    this.threadId = 'elena',
    this.needsYou = false,
    this.amount = 0,
    this.details = const [],
  });

  final String id, ref, title, kind, image, label, sub, threadId;
  final Stage step;
  final Tone tone;
  final bool needsYou;
  final int amount;
  final List<(String, String)> details;

  bool get active => step != Stage.delivered;
  String get asset => 'assets/images/$image.jpg';

  ConciergeRequest copyWith({Stage? step, String? label, String? sub, Tone? tone, bool? needsYou}) => ConciergeRequest(
        id: id, ref: ref, title: title, kind: kind, image: image, threadId: threadId, amount: amount, details: details,
        step: step ?? this.step, label: label ?? this.label, sub: sub ?? this.sub, tone: tone ?? this.tone, needsYou: needsYou ?? this.needsYou,
      );
}

final class Quote {
  const Quote({required this.title, required this.amount, required this.note, required this.requestId});
  final String title, note, requestId;
  final int amount;
}

final class Message {
  const Message({required this.id, required this.text, this.mine = false, this.stamp, this.quote});
  final String id, text;
  final bool mine;
  final String? stamp; // "Today 11:32": shown as a time divider above the message
  final Quote? quote;
}

final class Thread {
  const Thread({required this.id, required this.title, required this.image, required this.time, required this.messages, this.context, this.unread = false, this.quick = const []});
  final String id, title, image, time;
  final String? context; // the request the thread is about
  final List<Message> messages;
  final bool unread;
  final List<String> quick;

  String get asset => 'assets/images/$image.jpg';
  Message? get last => messages.lastWhereOrNull((m) => m.text.isNotEmpty);

  Thread copyWith({List<Message>? messages, bool? unread, String? time}) =>
      Thread(id: id, title: title, image: image, time: time ?? this.time, messages: messages ?? this.messages, context: context, unread: unread ?? this.unread, quick: quick);
}

enum Kyc { none, pending, verified }

enum AppIcon {
  persimon('Persimon', null),
  gold('Gold', Plan.gold),
  platinum('Platinum', Plan.platinum),
  black('Black', Plan.black);

  const AppIcon(this.label, this.plan);
  final String label;
  final Plan? plan;

  /// Name of the alternate icon in the iOS asset catalog / Android activity alias.
  String? get nativeName => plan == null ? null : 'AppIcon-$label';
}

extension<T> on List<T> {
  T? lastWhereOrNull(bool Function(T) test) {
    for (var i = length - 1; i >= 0; i--) {
      if (test(this[i])) return this[i];
    }
    return null;
  }
}
