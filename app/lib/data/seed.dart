import 'models.dart';

/// Sample content from prototype v2.3, matching the CMS's sample data.
/// Replaced by the backend once AWS Amplify is connected (see backend.dart).
abstract final class Seed {
  static const kycLimit = 10000; // EUR, set in CMS → Settings
  static const interests = ['Watches', 'Jewelry', 'Fashion', 'Art', 'Cars', 'Private jets', 'Yachts', 'Villas', 'Fine dining', 'Wellness'];
  static const brands = ['Hermès', 'Patek Philippe', 'Loro Piana', 'Aman', 'Bottega Veneta'];
  static const cities = ['Frankfurt', 'Paris', 'Dubai', 'Monaco'];
  static const watches = ['nautilus', 'daytona', 'submariner', 'royaloak', 'aquanaut', 'code1159'];
  static const drops = ['royaloak', 'kelly', 'daytona', 'nautilus'];

  static const planServices = {
    Plan.gold: ['Elena, your personal concierge', 'Replies within 15 minutes', 'The collection and curated drops', 'Insured delivery on purchases', 'Members-only events'],
    Plan.platinum: ['Everything in Gold', 'A dedicated lifestyle manager', 'Replies within 5 minutes', 'Early access to drops', 'Two chauffeur transfers a year'],
    Plan.black: ['Everything in Platinum', 'A personal team, around the clock', 'Private jet and yacht desk', 'Off-market pieces', 'Bespoke experiences worldwide'],
  };

  static const near = {
    'Frankfurt': ['car', 'fraChef', 'fraVilla'],
    'Paris': ['parShop', 'parChef', 'parCar'],
    'Dubai': ['dxbYacht', 'dxbVilla', 'dxbCar'],
    'Monaco': ['yacht', 'mcChef', 'mcVilla'],
  };

  static const _watchSpecs = [('Box & papers', 'Included')];

  static final items = <String, CatalogItem>{
    for (final i in <CatalogItem>[
      const CatalogItem(id: 'nautilus', kind: ItemKind.product, name: 'Nautilus 5711/1A', brand: 'Patek Philippe', image: 'watch-steel', priceLabel: 'Price on request',
          tags: ['Unworn', '2021', 'Full set'], blurb: 'The steel Nautilus with the blue gradient dial, sourced from a private collection in Geneva.',
          specs: [('Condition', 'Unworn'), ('Year', '2021'), ('Case', '40 mm, steel'), ..._watchSpecs, ('Delivery', '5–7 days, insured')]),
      const CatalogItem(id: 'daytona', kind: ItemKind.product, name: 'Daytona 116508', brand: 'Rolex', image: 'watch-gold', price: 38500, priceLabel: '€ 38,500',
          tags: ['Unworn', '2022'], blurb: 'Yellow gold with a black dial. Unworn, with the original protective stickers.',
          specs: [('Condition', 'Unworn'), ('Year', '2022'), ('Case', '40 mm, yellow gold'), ..._watchSpecs, ('Delivery', '3–5 days, insured')]),
      const CatalogItem(id: 'submariner', kind: ItemKind.product, name: 'Submariner 124060', brand: 'Rolex', image: 'watch-diver', price: 11900, priceLabel: '€ 11,900',
          tags: ['Excellent', '2021'], blurb: 'The no-date Submariner, lightly worn and fully serviced.',
          specs: [('Condition', 'Excellent'), ('Year', '2021'), ('Case', '41 mm, steel'), ..._watchSpecs, ('Delivery', '2–3 days, insured')]),
      const CatalogItem(id: 'royaloak', kind: ItemKind.product, name: 'Royal Oak 15500', brand: 'Audemars Piguet', image: 'watch-gold', price: 48000, priceLabel: '€ 48,000',
          tags: ['Very good', '2020'], blurb: 'An icon of integrated-bracelet design, verified by an independent watchmaker.',
          specs: [('Condition', 'Very good'), ('Year', '2020'), ('Case', '41 mm'), ..._watchSpecs, ('Delivery', '3–5 days, insured')]),
      const CatalogItem(id: 'aquanaut', kind: ItemKind.product, name: 'Aquanaut 5167A', brand: 'Patek Philippe', image: 'watch-diver', price: 52000, priceLabel: '€ 52,000',
          tags: ['Excellent', '2019'], blurb: 'The sporty Aquanaut on its original strap, serviced last spring.',
          specs: [('Condition', 'Excellent'), ('Year', '2019'), ('Case', '40 mm, steel'), ..._watchSpecs, ('Delivery', '3–5 days, insured')]),
      const CatalogItem(id: 'code1159', kind: ItemKind.product, name: 'Code 11.59', brand: 'Audemars Piguet', image: 'watch-steel', price: 41000, priceLabel: '€ 41,000',
          tags: ['Unworn', '2023'], blurb: 'A newer design with a domed sapphire crystal and an octagonal middle case.',
          specs: [('Condition', 'Unworn'), ('Year', '2023'), ('Case', '41 mm'), ..._watchSpecs, ('Delivery', '5–7 days, insured')]),
      const CatalogItem(id: 'kelly', kind: ItemKind.product, name: 'Kelly 25', brand: 'Hermès', image: 'handbag', priceLabel: 'Price on request',
          tags: ['New', 'Gold hardware'], blurb: 'Sourced new through a private client network and delivered with full receipts.',
          specs: [('Leather', 'Box calf'), ('Colour', 'Gold'), ('Hardware', 'Gold-plated'), ('Delivery', '2–3 weeks')]),
      const CatalogItem(id: 'chef', kind: ItemKind.service, name: 'Private chef at your villa', category: 'Dining', location: 'Mykonos', meta: '4–6 hours', image: 'chef',
          price: 2400, priceLabel: 'From € 2,400', includes: ['Menu designed with you', 'Sommelier pairing', 'Full setup and clean-up'], defaultQty: 4),
      const CatalogItem(id: 'chalet', kind: ItemKind.service, name: 'Chalet Les Arolles', category: 'Stay', location: 'Gstaad', meta: '6 bedrooms · Ski-in, ski-out', image: 'chalet',
          price: 9000, priceLabel: '€ 9,000 / night', includes: ['Private chef and butler', 'Ski guide on request', 'Airport transfers'], unit: 'Nights', defaultQty: 7),
      const CatalogItem(id: 'car', kind: ItemKind.service, name: 'Chauffeur service', category: 'Transport', location: 'Frankfurt', meta: 'Airport, city or by the hour', image: 'car',
          price: 280, priceLabel: 'From € 280', includes: ['Meet and greet at arrivals', 'Live flight tracking', 'Water and Wi-Fi on board'], unit: 'Hours', defaultQty: 3),
      const CatalogItem(id: 'yacht', kind: ItemKind.event, name: 'Private superyacht viewing', location: 'Monaco', meta: 'Sat, 19 Dec · 16:00', image: 'yacht', priceLabel: 'Included with Gold',
          blurb: 'Board three superyachts with a broker, then stay for dinner on deck.',
          specs: [('Date', 'Sat, 19 Dec'), ('Location', 'Port Hercule'), ('Dress code', 'Smart casual'), ('Guests', '+1 allowed')]),
      const CatalogItem(id: 'fraChef', kind: ItemKind.service, name: "Chef's table in Sachsenhausen", category: 'Dining', location: 'Frankfurt', meta: 'Tonight · 8 seats', image: 'chef',
          price: 380, priceLabel: 'From € 380 pp', includes: ['Seven-course tasting menu', 'Wine pairing', 'Meet the chef']),
      const CatalogItem(id: 'fraVilla', kind: ItemKind.service, name: 'Weekend at a Rheingau estate', category: 'Stay', location: 'Rheingau · 40 min', meta: 'Vineyard villa · 4 bedrooms', image: 'villa',
          price: 2600, priceLabel: '€ 2,600 / night', includes: ['Private wine tasting', 'Chauffeur from Frankfurt', 'Breakfast on the terrace'], unit: 'Nights'),
      const CatalogItem(id: 'parShop', kind: ItemKind.service, name: 'After-hours private shopping', category: 'Shopping', location: 'Paris', meta: 'Avenue Montaigne · 2 hours', image: 'handbag',
          priceLabel: 'Complimentary for Gold', includes: ['A personal stylist', 'Champagne on arrival', 'Delivery to your hotel']),
      const CatalogItem(id: 'parChef', kind: ItemKind.service, name: "Chef's table in Le Marais", category: 'Dining', location: 'Paris', meta: 'Tonight · 6 seats', image: 'chef',
          price: 420, priceLabel: 'From € 420 pp', includes: ['Nine-course tasting menu', 'Sommelier pairing', 'Kitchen tour']),
      const CatalogItem(id: 'parCar', kind: ItemKind.service, name: 'Chauffeur by the day', category: 'Transport', location: 'Paris', meta: 'Up to 10 hours', image: 'car',
          price: 950, priceLabel: 'From € 950', includes: ['Bilingual driver', 'Airport pickup included', 'Wi-Fi on board'], unit: 'Days', defaultQty: 1),
      const CatalogItem(id: 'dxbYacht', kind: ItemKind.service, name: 'Sunset cruise, Dubai Marina', category: 'Experience', location: 'Dubai', meta: '3 hours · up to 12 guests', image: 'yacht',
          price: 3200, priceLabel: 'From € 3,200', includes: ['Crew and captain', 'Dinner on deck', 'Hotel transfers'], defaultQty: 6),
      const CatalogItem(id: 'dxbVilla', kind: ItemKind.service, name: 'Desert villa with private pool', category: 'Stay', location: 'Dubai', meta: '5 bedrooms · Butler service', image: 'villa',
          price: 7500, priceLabel: '€ 7,500 / night', includes: ['Butler and chef', 'Desert safari', 'Airport transfers'], unit: 'Nights', defaultQty: 3),
      const CatalogItem(id: 'dxbCar', kind: ItemKind.service, name: 'Chauffeur, Rolls-Royce Ghost', category: 'Transport', location: 'Dubai', meta: 'By the hour or day', image: 'car',
          price: 240, priceLabel: 'From € 240 / hour', includes: ['Meet and greet', 'Live flight tracking', 'Water and Wi-Fi'], unit: 'Hours', defaultQty: 4),
      const CatalogItem(id: 'mcChef', kind: ItemKind.service, name: 'Dinner above the harbour', category: 'Dining', location: 'Monaco', meta: 'Private terrace · 8 guests', image: 'chef',
          price: 4800, priceLabel: 'From € 4,800', includes: ['Menu designed with you', 'Sommelier pairing', 'Harbour views'], defaultQty: 4),
      const CatalogItem(id: 'mcVilla', kind: ItemKind.service, name: 'Cap Ferrat villa for the weekend', category: 'Stay', location: 'Cap Ferrat · 20 min', meta: 'Sea view · 6 bedrooms', image: 'villa',
          price: 14000, priceLabel: '€ 14,000 / night', includes: ['Private chef', 'Boat transfer to Monaco', 'Daily housekeeping']),
    ])
      i.id: i,
  };

  static const quote = Quote(title: 'Nautilus 5711/1A', amount: 142000, note: 'Unworn 2021, full set. Insured delivery to Frankfurt included.', requestId: 'patek');

  static const requests = [
    ConciergeRequest(id: 'patek', ref: 'PR-2038', title: 'Nautilus 5711/1A', kind: 'Product', image: 'watch-steel', step: Stage.quoted, label: 'Quote ready',
        sub: '€ 142,000 · valid until 24 Dec', tone: Tone.tint, threadId: 'patek', needsYou: true, amount: 142000,
        details: [('Condition', 'Unworn'), ('Year', '2021'), ('Case', '40 mm, steel'), ('Box & papers', 'Included')]),
    ConciergeRequest(id: 'gstaad', ref: 'PR-2036', title: 'Gstaad chalet for Christmas', kind: 'Travel', image: 'chalet', step: Stage.requested, label: 'Elena needs details',
        sub: 'Dates and number of guests', tone: Tone.orange, threadId: 'gstaad', needsYou: true),
    ConciergeRequest(id: 'noma', ref: 'PR-2041', title: 'Table for 4 at Noma', kind: 'Dining', image: 'chef', step: Stage.requested, label: 'Checking availability',
        sub: 'Fri, 18 Dec · 20:00', tone: Tone.muted, threadId: 'noma'),
    ConciergeRequest(id: 'chauffeur', ref: 'PR-2033', title: 'Chauffeur from FRA', kind: 'Transport', image: 'car', step: Stage.paid, label: 'Confirmed',
        sub: 'Today 18:30 · Terminal 1', tone: Tone.green),
    ConciergeRequest(id: 'mykonos', ref: 'PR-1987', title: 'Dinner on a Mykonos terrace', kind: 'Dining', image: 'chef', step: Stage.delivered, label: 'Completed',
        sub: '30 Oct · € 2,400', tone: Tone.muted),
    ConciergeRequest(id: 'kelly', ref: 'PR-1952', title: 'Hermès Kelly 25', kind: 'Product', image: 'handbag', step: Stage.delivered, label: 'Delivered',
        sub: '8 Oct · € 31,600', tone: Tone.muted),
  ];

  static const threads = [
    Thread(id: 'elena', title: 'Elena', image: 'concierge', time: '12:04', quick: ['Thank you', 'Can you call me?', 'What can you arrange?'], messages: [
      Message(id: 'e1', text: "Hi Nadia, I'm Elena, your concierge. Message me any time, for anything.", stamp: 'Today 09:02'),
      Message(id: 'e2', text: 'Your chauffeur is confirmed for 18:30 at Terminal 1, arrivals hall B.'),
    ], unread: true),
    Thread(id: 'patek', title: 'Nautilus 5711/1A', image: 'watch-steel', time: '11:40', context: 'Nautilus 5711/1A', quick: ['Sounds good', 'Can it arrive Friday?', 'Any alternatives?'], messages: [
      Message(id: 'p1', text: 'Good news, I found one. Unworn, 2021, full set.', stamp: 'Today 11:32'),
      Message(id: 'p2', text: 'Great. Can you include delivery to Frankfurt?', mine: true),
      Message(id: 'p3', text: '', quote: quote),
      Message(id: 'p4', text: 'Done. Quote updated, valid until 24 Dec.'),
    ], unread: true),
    Thread(id: 'gstaad', title: 'Gstaad chalet', image: 'chalet', time: 'Yesterday', context: 'Gstaad chalet for Christmas', quick: ['23–30 Dec, 6 guests', 'We are flexible'], messages: [
      Message(id: 'g1', text: 'Looking for a chalet in Gstaad over Christmas.', mine: true, stamp: 'Yesterday 19:05'),
      Message(id: 'g2', text: 'Lovely. Which dates work, and how many guests?'),
    ]),
    Thread(id: 'noma', title: 'Table at Noma', image: 'chef', time: 'Monday', context: 'Table for 4 at Noma', quick: ['Thank you', 'Any time after 7 works'], messages: [
      Message(id: 'n1', text: 'Table for 4 at Noma, Friday around 8pm.', mine: true, stamp: 'Monday 09:14'),
      Message(id: 'n2', text: "I'm checking with the restaurant now. I'll confirm by tonight."),
    ]),
  ];

  /// What Elena says next in each thread (the live backend replaces this).
  static const replies = {
    'elena': ['Of course. Leave it with me.', 'Happy to. I will call you in five minutes.', 'Anything at all: rare pieces, stays, tables, travel. Just tell me what you have in mind.'],
    'patek': ['Friday works. I will confirm the delivery slot by tonight.', 'I can hold it for you until 24 Dec.', 'I have two alternatives in mind. Sending details shortly.'],
    'gstaad': ['Perfect. I will shortlist three chalets by tomorrow.', 'Noted. I will check what is available for those dates.'],
    'noma': ['Noted. I will let you know the moment they confirm.'],
  };

  static const menus = {
    'sort': ['Featured', 'Price: Low to High', 'Price: High to Low'],
    'clothing': ['S / 46', 'M / 48', 'L / 50', 'XL / 52'],
    'shoes': ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    'ring': ['52', '53', '54', '55', '56'],
    'dietary': ['None', 'Vegetarian', 'Vegan', 'Pescatarian', 'Gluten-free'],
    'cuisine': ['Japanese', 'Italian', 'French', 'Lebanese', 'Nordic'],
    'deliver': ['Home · Frankfurt', 'Office · Frankfurt', 'Hotel · Paris'],
    'date': ['Fri, 18 Dec', 'Sat, 19 Dec', 'Sun, 20 Dec', 'Fri, 25 Dec'],
    'budget': ['Flexible', 'Up to € 5,000', '€ 5,000 – 20,000', '€ 20,000+'],
    'category': ['Anything', 'Product', 'Travel', 'Dining', 'Event', 'Transport'],
    'when': ['Flexible', 'Today', 'This week', 'This month'],
    'where': ['Frankfurt', 'Paris', 'London', 'Mykonos', 'Gstaad'],
    'card': ['Visa •••• 4417', 'Mastercard •••• 2210'],
    'ddate': ['Dec 28 – 30', 'Dec 31 – Jan 2', 'Collect in Geneva'],
  };
}
