import { img } from "@/lib/asset";
import type { DB, Product, Service, Member, Request, Conversation, Message } from "./types";

/** Sample content, taken from the app prototype v2.3. Times are relative to first load. */
export function seed(now = Date.now()): DB {
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();
  const inDays = (d: number) => new Date(now + d * 86_400_000).toISOString();

  const product = (p: Partial<Product> & Pick<Product, "id" | "name" | "brand" | "price">): Product => ({
    category: "Watches", images: [img("watch-steel")], tags: [], specs: [], blurb: "", status: "published",
    access: "all", featured: false, stock: 1, updatedAt: ago(60 * 24 * 3), ...p,
  });
  const svc = (s: Partial<Service> & Pick<Service, "id" | "name" | "cityId">): Service => ({
    kind: "service", category: "Dining", location: "", meta: "", priceFrom: 0, priceLabel: "", unit: "Guests",
    defaultQty: 2, includes: [], image: img("chef"), status: "published", access: "all", complimentaryFor: [],
    updatedAt: ago(60 * 24 * 2), ...s,
  });

  const products: Product[] = [
    product({ id: "nautilus", name: "Nautilus 5711/1A", brand: "Patek Philippe", price: 0, images: [img("watch-steel")], tags: ["Unworn", "2021", "Full set"], featured: true, access: "platinum",
      specs: [{ label: "Condition", value: "Unworn" }, { label: "Year", value: "2021" }, { label: "Case", value: "40 mm, steel" }, { label: "Box & papers", value: "Included" }, { label: "Delivery", value: "5–7 days, insured" }],
      blurb: "The steel Nautilus with the blue gradient dial, sourced from a private collection in Geneva." }),
    product({ id: "daytona", name: "Daytona 116508", brand: "Rolex", price: 38500, images: [img("watch-gold")], tags: ["Unworn", "2022"], featured: true,
      specs: [{ label: "Condition", value: "Unworn" }, { label: "Year", value: "2022" }, { label: "Case", value: "40 mm, yellow gold" }, { label: "Box & papers", value: "Included" }, { label: "Delivery", value: "3–5 days, insured" }],
      blurb: "Yellow gold with a black dial. Unworn, with the original protective stickers." }),
    product({ id: "submariner", name: "Submariner 124060", brand: "Rolex", price: 11900, images: [img("watch-diver")], tags: ["Excellent", "2021"], stock: 2,
      specs: [{ label: "Condition", value: "Excellent" }, { label: "Year", value: "2021" }, { label: "Case", value: "41 mm, steel" }, { label: "Box & papers", value: "Included" }, { label: "Delivery", value: "2–3 days, insured" }],
      blurb: "The no-date Submariner, lightly worn and fully serviced." }),
    product({ id: "royaloak", name: "Royal Oak 15500", brand: "Audemars Piguet", price: 48000, images: [img("watch-gold")], tags: ["Very good", "2020"], featured: true,
      specs: [{ label: "Condition", value: "Very good" }, { label: "Year", value: "2020" }, { label: "Case", value: "41 mm" }, { label: "Box & papers", value: "Included" }, { label: "Delivery", value: "3–5 days, insured" }],
      blurb: "An icon of integrated-bracelet design, verified by an independent watchmaker." }),
    product({ id: "aquanaut", name: "Aquanaut 5167A", brand: "Patek Philippe", price: 52000, images: [img("watch-diver")], tags: ["Excellent", "2019"],
      specs: [{ label: "Condition", value: "Excellent" }, { label: "Year", value: "2019" }, { label: "Case", value: "40 mm, steel" }, { label: "Box & papers", value: "Included" }, { label: "Delivery", value: "3–5 days, insured" }],
      blurb: "The sporty Aquanaut on its original strap, serviced last spring." }),
    product({ id: "code1159", name: "Code 11.59", brand: "Audemars Piguet", price: 41000, images: [img("watch-steel")], tags: ["Unworn", "2023"], status: "draft",
      specs: [{ label: "Condition", value: "Unworn" }, { label: "Year", value: "2023" }, { label: "Case", value: "41 mm" }, { label: "Box & papers", value: "Included" }, { label: "Delivery", value: "5–7 days, insured" }],
      blurb: "A newer design with a domed sapphire crystal and an octagonal middle case." }),
    product({ id: "kelly", name: "Kelly 25", brand: "Hermès", category: "Bags", price: 0, images: [img("handbag")], tags: ["New", "Gold hardware"], featured: true, access: "black",
      specs: [{ label: "Leather", value: "Box calf" }, { label: "Colour", value: "Gold" }, { label: "Hardware", value: "Gold-plated" }, { label: "Delivery", value: "2–3 weeks" }],
      blurb: "Sourced new through a private client network and delivered with full receipts." }),
  ];

  const services: Service[] = [
    svc({ id: "chef", name: "Private chef at your villa", cityId: null, location: "Mykonos", meta: "4–6 hours", priceFrom: 2400, priceLabel: "From € 2,400", includes: ["Menu designed with you", "Sommelier pairing", "Full setup and clean-up"], defaultQty: 4 }),
    svc({ id: "chalet", name: "Chalet Les Arolles", category: "Stay", cityId: null, location: "Gstaad", meta: "6 bedrooms · Ski-in, ski-out", priceFrom: 9000, priceLabel: "€ 9,000 / night", unit: "Nights", defaultQty: 7, image: img("chalet"), includes: ["Private chef and butler", "Ski guide on request", "Airport transfers"] }),
    svc({ id: "car", name: "Chauffeur service", category: "Transport", cityId: "frankfurt", location: "Frankfurt", meta: "Airport, city or by the hour", priceFrom: 280, priceLabel: "From € 280", unit: "Hours", defaultQty: 3, image: img("car"), includes: ["Meet and greet at arrivals", "Live flight tracking", "Water and Wi-Fi on board"] }),
    svc({ id: "yacht", kind: "event", name: "Private superyacht viewing", category: "Event", cityId: "monaco", location: "Monaco", meta: "Sat, 5 Dec · 16:00", priceFrom: 0, priceLabel: "Included with Gold", image: img("yacht"), complimentaryFor: ["gold", "platinum", "black"] }),
    svc({ id: "fraChef", name: "Chef's table in Sachsenhausen", cityId: "frankfurt", location: "Frankfurt", meta: "Tonight · 8 seats", priceFrom: 380, priceLabel: "From € 380 pp", includes: ["Seven-course tasting menu", "Wine pairing", "Meet the chef"] }),
    svc({ id: "fraVilla", name: "Weekend at a Rheingau estate", category: "Stay", cityId: "frankfurt", location: "Rheingau · 40 min", meta: "Vineyard villa · 4 bedrooms", priceFrom: 2600, priceLabel: "€ 2,600 / night", unit: "Nights", image: img("villa"), includes: ["Private wine tasting", "Chauffeur from Frankfurt", "Breakfast on the terrace"] }),
    svc({ id: "parShop", name: "After-hours private shopping", category: "Shopping", cityId: "paris", location: "Paris", meta: "Avenue Montaigne · 2 hours", priceFrom: 0, priceLabel: "Complimentary for Gold", image: img("handbag"), includes: ["A personal stylist", "Champagne on arrival", "Delivery to your hotel"], complimentaryFor: ["gold", "platinum", "black"] }),
    svc({ id: "parChef", name: "Chef's table in Le Marais", cityId: "paris", location: "Paris", meta: "Tonight · 6 seats", priceFrom: 420, priceLabel: "From € 420 pp", includes: ["Nine-course tasting menu", "Sommelier pairing", "Kitchen tour"] }),
    svc({ id: "parCar", name: "Chauffeur by the day", category: "Transport", cityId: "paris", location: "Paris", meta: "Up to 10 hours", priceFrom: 950, priceLabel: "From € 950", unit: "Days", defaultQty: 1, image: img("car"), includes: ["Bilingual driver", "Airport pickup included", "Wi-Fi on board"] }),
    svc({ id: "dxbYacht", name: "Sunset cruise, Dubai Marina", category: "Experience", cityId: "dubai", location: "Dubai", meta: "3 hours · up to 12 guests", priceFrom: 3200, priceLabel: "From € 3,200", defaultQty: 6, image: img("yacht"), includes: ["Crew and captain", "Dinner on deck", "Hotel transfers"] }),
    svc({ id: "dxbVilla", name: "Desert villa with private pool", category: "Stay", cityId: "dubai", location: "Dubai", meta: "5 bedrooms · Butler service", priceFrom: 7500, priceLabel: "€ 7,500 / night", unit: "Nights", defaultQty: 3, image: img("villa"), includes: ["Butler and chef", "Desert safari", "Airport transfers"] }),
    svc({ id: "dxbCar", name: "Chauffeur, Rolls-Royce Ghost", category: "Transport", cityId: "dubai", location: "Dubai", meta: "By the hour or day", priceFrom: 240, priceLabel: "From € 240 / hour", unit: "Hours", defaultQty: 4, image: img("car"), includes: ["Meet and greet", "Live flight tracking", "Water and Wi-Fi"] }),
    svc({ id: "mcChef", name: "Dinner above the harbour", cityId: "monaco", location: "Monaco", meta: "Private terrace · 8 guests", priceFrom: 4800, priceLabel: "From € 4,800", defaultQty: 4, includes: ["Menu designed with you", "Sommelier pairing", "Harbour views"], access: "platinum" }),
    svc({ id: "mcVilla", name: "Cap Ferrat villa for the weekend", category: "Stay", cityId: "monaco", location: "Cap Ferrat · 20 min", meta: "Sea view · 6 bedrooms", priceFrom: 14000, priceLabel: "€ 14,000 / night", unit: "Nights", image: img("villa"), includes: ["Private chef", "Boat transfer to Monaco", "Daily housekeeping"], access: "black" }),
  ];

  const m = (x: Partial<Member> & Pick<Member, "id" | "name" | "plan" | "city">): Member => ({
    email: x.name.toLowerCase().split(" ")[0] + "@" + "mail.com", phone: "+49 151 2345 6789", renews: x.plan ? inDays(60 + x.name.length * 9) : null,
    memberNo: "00" + (400 + x.name.length * 3), since: ago(60 * 24 * (40 + x.name.length * 12)), status: x.plan ? "active" : "new", kyc: "none",
    conciergeId: x.plan === "black" ? "yasmin" : x.plan === "platinum" ? "marc" : x.plan ? "elena" : null, interests: [], preferences: [], notes: "", ...x,
  });
  const members: Member[] = [
    m({ id: "nadia", name: "Nadia Kessler", email: "nadia@mail.com", plan: "gold", city: "Frankfurt", renews: "2027-01-12T00:00:00.000Z", memberNo: "00412", kyc: "pending",
      interests: ["Watches", "Art", "Villas", "Fine dining"], notes: "Prefers messages over calls. Collects steel sports watches.",
      preferences: [{ label: "Clothing", value: "M / 48" }, { label: "Shoes", value: "EU 42" }, { label: "Ring", value: "54" }, { label: "Dietary", value: "Vegetarian" }, { label: "Cuisine", value: "Japanese" }, { label: "Deliver to", value: "Home · Frankfurt" }] }),
    m({ id: "alexander", name: "Alexander Voss", plan: "black", city: "Monaco", kyc: "verified", interests: ["Yachts", "Cars", "Watches"], notes: "Grand Prix every year. Always the same table at Le Louis XV." }),
    m({ id: "sofia", name: "Sofia Marchetti", plan: "platinum", city: "Paris", kyc: "rejected", interests: ["Fashion", "Art", "Jewelry"] }),
    m({ id: "omar", name: "Omar Haddad", plan: "black", city: "Dubai", kyc: "verified", interests: ["Private jets", "Villas", "Cars"], phone: "+971 50 123 4567" }),
    m({ id: "charlotte", name: "Charlotte Weber", plan: "gold", city: "Frankfurt", interests: ["Wellness", "Fine dining"] }),
    m({ id: "julien", name: "Julien Moreau", plan: "platinum", city: "Paris", kyc: "verified", interests: ["Fine dining", "Art"], phone: "+33 6 12 34 56 78" }),
    m({ id: "layla", name: "Layla Al Mansouri", plan: "gold", city: "Dubai", interests: ["Fashion", "Wellness", "Villas"] }),
    m({ id: "henrik", name: "Henrik Lindqvist", plan: "platinum", city: "Monaco", kyc: "pending", interests: ["Yachts", "Watches"] }),
    m({ id: "amelia", name: "Amelia Hart", plan: "gold", city: "Paris", interests: ["Art", "Jewelry"], status: "lapsed", renews: ago(60 * 24 * 12) }),
    m({ id: "theo", name: "Theo Brandt", plan: null, city: "Frankfurt", interests: ["Cars", "Watches"], since: ago(60 * 26) }),
    m({ id: "maya", name: "Maya Chen", plan: null, city: "Dubai", interests: ["Villas", "Fine dining"], since: ago(60 * 5) }),
    m({ id: "victoria", name: "Victoria Lang", plan: "black", city: "Paris", kyc: "verified", interests: ["Art", "Jewelry", "Private jets"] }),
  ];

  const staff = [
    { id: "mehrad", name: "Mehrad Radfar", email: "mehrad@persimon.co", role: "admin" as const, title: "Product", online: true },
    { id: "elena", name: "Elena Rossi", email: "elena@persimon.co", role: "concierge" as const, title: "Concierge · Gold", avatar: img("concierge"), online: true },
    { id: "marc", name: "Marc Duval", email: "marc@persimon.co", role: "concierge" as const, title: "Lifestyle manager · Platinum", online: true },
    { id: "yasmin", name: "Yasmin Karimi", email: "yasmin@persimon.co", role: "concierge" as const, title: "Personal team · Black", online: false },
    { id: "leo", name: "Leo Hartmann", email: "leo@persimon.co", role: "editor" as const, title: "Content editor", online: false },
  ];

  const req = (r: Partial<Request> & Pick<Request, "id" | "ref" | "memberId" | "title" | "kind" | "status">, minAgo: number): Request => ({
    image: img("chef"), amount: 0, assigneeId: null, conversationId: null, when: "Flexible", budget: "Flexible", details: "",
    createdAt: ago(minAgo), updatedAt: ago(Math.max(1, minAgo / 3)), timeline: [{ at: ago(minAgo), text: "Request sent from the app" }], ...r,
  });
  const requests: Request[] = [
    req({ id: "patek", ref: "PR-2038", memberId: "nadia", title: "Nautilus 5711/1A", kind: "Product", status: "quoted", image: img("watch-steel"), itemId: "nautilus", amount: 142000, assigneeId: "elena", conversationId: "patek", when: "Before Christmas",
      details: "Unworn if possible, full set. Delivery to Frankfurt.", timeline: [{ at: ago(60 * 26), text: "Request sent from the app" }, { at: ago(60 * 4), text: "Found one: unworn, 2021, full set", by: "elena" }, { at: ago(60 * 3), text: "Quote sent · € 142,000", by: "elena" }] }, 60 * 26),
    req({ id: "gstaad", ref: "PR-2036", memberId: "nadia", title: "Gstaad chalet for Christmas", kind: "Travel", status: "requested", image: img("chalet"), assigneeId: "elena", conversationId: "gstaad", when: "23–30 Dec", budget: "€ 20,000+", details: "6 guests, ski-in ski-out preferred." }, 60 * 20),
    req({ id: "noma", ref: "PR-2041", memberId: "nadia", title: "Table for 4 at Noma", kind: "Dining", status: "requested", image: img("chef"), assigneeId: "elena", conversationId: "noma", when: "Friday, around 8pm" }, 60 * 24 * 1.2),
    req({ id: "chauffeur", ref: "PR-2033", memberId: "nadia", title: "Chauffeur from FRA", kind: "Transport", status: "paid", image: img("car"), itemId: "car", amount: 280, assigneeId: "elena", conversationId: "elena", when: "Today 18:30" }, 60 * 24 * 2),
    req({ id: "mykonos", ref: "PR-1987", memberId: "nadia", title: "Dinner on a Mykonos terrace", kind: "Dining", status: "delivered", image: img("chef"), itemId: "chef", amount: 2400, assigneeId: "elena", conversationId: "elena" }, 60 * 24 * 40),
    req({ id: "kellyreq", ref: "PR-1952", memberId: "nadia", title: "Hermès Kelly 25", kind: "Product", status: "delivered", image: img("handbag"), itemId: "kelly", amount: 31600, assigneeId: "elena", conversationId: "elena" }, 60 * 24 * 70),
    req({ id: "jet", ref: "PR-2044", memberId: "omar", title: "Jet from Nice to Dubai", kind: "Travel", status: "quoted", image: img("yacht"), amount: 84000, assigneeId: "yasmin", conversationId: "omar", when: "2 Jan", details: "Light jet is fine, 4 passengers, one dog." }, 60 * 9),
    req({ id: "gp", ref: "PR-2045", memberId: "alexander", title: "Terrace for the Monaco Grand Prix", kind: "Event", status: "requested", image: img("yacht"), assigneeId: "yasmin", conversationId: "alexander", when: "May, race weekend", budget: "Flexible" }, 60 * 3),
    req({ id: "birkin", ref: "PR-2046", memberId: "sofia", title: "Birkin 30 in Gold", kind: "Product", status: "requested", image: img("handbag"), assigneeId: null, conversationId: "sofia", budget: "€ 20,000+" }, 42),
    req({ id: "sardinia", ref: "PR-2039", memberId: "henrik", title: "Yacht week in Sardinia", kind: "Travel", status: "quoted", image: img("yacht"), amount: 68000, assigneeId: "marc", when: "July" }, 60 * 24 * 3),
    req({ id: "lecinq", ref: "PR-2040", memberId: "julien", title: "Anniversary dinner at Le Cinq", kind: "Dining", status: "paid", image: img("chef"), amount: 1800, assigneeId: "marc", conversationId: "julien", when: "Sat, 19 Dec" }, 60 * 24 * 2.5),
    req({ id: "nye", ref: "PR-2047", memberId: "layla", title: "Desert villa for New Year's Eve", kind: "Travel", status: "requested", image: img("villa"), itemId: "dxbVilla", assigneeId: null, when: "30 Dec – 2 Jan", budget: "€ 20,000+" }, 18),
    req({ id: "jewel", ref: "PR-2032", memberId: "victoria", title: "Signed Calder mobile", kind: "Art", status: "delivered", image: img("villa"), amount: 210000, assigneeId: "yasmin" }, 60 * 24 * 20),
  ];

  let mid = 0;
  const msg = (from: Message["from"], text: string, minAgo: number, extra: Partial<Message> = {}): Message => ({
    id: `m${++mid}`, from, kind: "text", text, at: ago(minAgo), ...(from === "staff" ? { staffId: "elena" } : {}), ...extra,
  });
  const conv = (c: Partial<Conversation> & Pick<Conversation, "id" | "memberId" | "title" | "messages">): Conversation => ({
    requestId: null, assigneeId: "elena", status: "open", unread: 0, ...c,
  });
  const conversations: Conversation[] = [
    conv({ id: "patek", memberId: "nadia", title: "Nautilus 5711/1A", image: img("watch-steel"), requestId: "patek", unread: 1, messages: [
      msg("staff", "Good news, I found one. Unworn, 2021, full set.", 60 * 4),
      msg("member", "Great. Can you include delivery to Frankfurt?", 60 * 3.6),
      msg("staff", "", 60 * 3.2, { kind: "quote", quote: { title: "Nautilus 5711/1A · insured delivery", amount: 142000, validUntil: "24 Dec" } }),
      msg("staff", "Done. Quote updated, valid until 24 Dec.", 60 * 3.1),
      msg("member", "Can it arrive Friday?", 6),
    ] }),
    conv({ id: "elena", memberId: "nadia", title: "Concierge chat", requestId: "chauffeur", messages: [
      msg("staff", "Hi Nadia, I'm Elena, your concierge. Message me any time, for anything.", 60 * 24 * 90),
      msg("staff", "Your chauffeur is confirmed for 18:30 at Terminal 1, arrivals hall B.", 60 * 2),
      msg("staff", "Driver: Thomas, black S-Class.", 60 * 2, { kind: "note", text: "Driver: Thomas, black S-Class. Flight LH 401 tracked." }),
    ] }),
    conv({ id: "gstaad", memberId: "nadia", title: "Gstaad chalet for Christmas", image: img("chalet"), requestId: "gstaad", messages: [
      msg("member", "Looking for a chalet in Gstaad over Christmas.", 60 * 20),
      msg("staff", "Lovely. Which dates work, and how many guests?", 60 * 19.5),
      msg("member", "23–30 Dec, 6 guests", 60 * 19),
    ] }),
    conv({ id: "noma", memberId: "nadia", title: "Table at Noma", image: img("chef"), requestId: "noma", messages: [
      msg("member", "Table for 4 at Noma, Friday around 8pm.", 60 * 29),
      msg("staff", "I'm checking with the restaurant now. I'll confirm by tonight.", 60 * 28),
    ] }),
    conv({ id: "omar", memberId: "omar", title: "Jet from Nice to Dubai", image: img("yacht"), requestId: "jet", assigneeId: "yasmin", unread: 2, messages: [
      msg("member", "Need a jet from Nice to Dubai on the 2nd. Four of us and the dog.", 60 * 9),
      msg("staff", "Of course. Two options coming within the hour.", 60 * 8.7, { staffId: "yasmin" }),
      msg("staff", "", 60 * 7, { staffId: "yasmin", kind: "quote", quote: { title: "Citation Latitude · NCE → DXB", amount: 84000, validUntil: "18 Dec" } }),
      msg("member", "Looks good. Can the car meet us on the tarmac?", 25),
      msg("member", "Also vegetarian catering please.", 24),
    ] }),
    conv({ id: "alexander", memberId: "alexander", title: "Monaco Grand Prix", image: img("yacht"), requestId: "gp", assigneeId: "yasmin", unread: 1, messages: [
      msg("member", "Can you get us a terrace for the Grand Prix again? Same as last year.", 60 * 3),
    ] }),
    conv({ id: "sofia", memberId: "sofia", title: "Birkin 30 in Gold", image: img("handbag"), requestId: "birkin", assigneeId: null, unread: 1, messages: [
      msg("member", "Hi! Is there any chance of a Birkin 30 in Gold before February?", 42),
    ] }),
    conv({ id: "julien", memberId: "julien", title: "Le Cinq", image: img("chef"), requestId: "lecinq", assigneeId: "marc", messages: [
      msg("member", "Booked, thank you! Could they prepare something for our anniversary?", 60 * 30),
      msg("staff", "Already arranged: a small cake and a bottle of Krug at the table.", 60 * 29, { staffId: "marc" }),
    ] }),
  ];

  return {
    plans: [
      { id: "gold", name: "Gold", priceYearly: 1000, replyMinutes: 15, order: 0, colors: ["#EBD9AE", "#A27C38", "#3D2A0C"],
        services: ["Elena, your personal concierge", "Replies within 15 minutes", "The collection and curated drops", "Insured delivery on purchases", "Members-only events"] },
      { id: "platinum", name: "Platinum", priceYearly: 3000, replyMinutes: 5, order: 1, colors: ["#8794A1", "#2C343D", "#FFFFFF"],
        services: ["Everything in Gold", "A dedicated lifestyle manager", "Replies within 5 minutes", "Early access to drops", "Two chauffeur transfers a year"] },
      { id: "black", name: "Black", priceYearly: 10000, replyMinutes: 2, order: 2, colors: ["#3A3A3C", "#0B0B0C", "#E8D3A8"],
        services: ["Everything in Platinum", "A personal team, around the clock", "Private jet and yacht desk", "Off-market pieces", "Bespoke experiences worldwide"] },
    ],
    cities: [
      { id: "frankfurt", name: "Frankfurt", country: "Germany", enabled: true, image: img("car"), nearIds: ["car", "fraChef", "fraVilla"] },
      { id: "paris", name: "Paris", country: "France", enabled: true, image: img("handbag"), nearIds: ["parShop", "parChef", "parCar"] },
      { id: "dubai", name: "Dubai", country: "United Arab Emirates", enabled: true, image: img("villa"), nearIds: ["dxbYacht", "dxbVilla", "dxbCar"] },
      { id: "monaco", name: "Monaco", country: "Monaco", enabled: true, image: img("yacht"), nearIds: ["yacht", "mcChef", "mcVilla"] },
    ],
    products,
    services,
    members,
    staff,
    requests,
    conversations,
    orders: [
      { id: "o1", ref: "PO-5512", memberId: "nadia", requestId: "patek", title: "Nautilus 5711/1A", image: img("watch-steel"), total: 142000, paid: 0, method: "Visa •••• 4417", status: "awaiting_kyc", createdAt: ago(60 * 3) },
      { id: "o2", ref: "PO-5509", memberId: "omar", requestId: "jet", title: "Jet from Nice to Dubai", image: img("yacht"), total: 84000, paid: 25200, method: "Wire transfer", status: "deposit_paid", createdAt: ago(60 * 6) },
      { id: "o3", ref: "PO-5507", memberId: "julien", requestId: "lecinq", title: "Anniversary dinner at Le Cinq", image: img("chef"), total: 1800, paid: 1800, method: "Amex •••• 1008", status: "paid", createdAt: ago(60 * 24 * 2) },
      { id: "o4", ref: "PO-5501", memberId: "nadia", requestId: "chauffeur", title: "Chauffeur from FRA", image: img("car"), total: 280, paid: 280, method: "Visa •••• 4417", status: "paid", createdAt: ago(60 * 24 * 2) },
      { id: "o5", ref: "PO-5488", memberId: "henrik", requestId: "sardinia", title: "Yacht week in Sardinia", image: img("yacht"), total: 68000, paid: 0, method: "—", status: "awaiting_kyc", createdAt: ago(60 * 24 * 1) },
      { id: "o6", ref: "PO-5420", memberId: "nadia", requestId: "kellyreq", title: "Hermès Kelly 25", image: img("handbag"), total: 31600, paid: 31600, method: "Visa •••• 4417", status: "paid", createdAt: ago(60 * 24 * 68) },
      { id: "o7", ref: "PO-5398", memberId: "victoria", requestId: "jewel", title: "Signed Calder mobile", image: img("villa"), total: 210000, paid: 210000, method: "Wire transfer", status: "paid", createdAt: ago(60 * 24 * 19) },
      { id: "o8", ref: "PO-5371", memberId: "amelia", requestId: null, title: "Private chef at your villa", image: img("chef"), total: 2400, paid: 2400, method: "Visa •••• 9921", status: "refunded", createdAt: ago(60 * 24 * 30) },
    ],
    kyc: [
      { id: "k1", memberId: "nadia", status: "pending", reference: "VRF-88213", reason: "Order PO-5512", amount: 142000, startedAt: ago(60 * 2.8) },
      { id: "k2", memberId: "henrik", status: "pending", reference: "VRF-88190", reason: "Order PO-5488", amount: 68000, startedAt: ago(60 * 23) },
      { id: "k3", memberId: "sofia", status: "rejected", reference: "VRF-87940", reason: "Order PO-5466", amount: 18200, startedAt: ago(60 * 24 * 6), decidedAt: ago(60 * 24 * 5.8), note: "Passport photo unreadable. Asked her to try again." },
      { id: "k4", memberId: "omar", status: "verified", reference: "VRF-87522", reason: "Order PO-5509", amount: 84000, startedAt: ago(60 * 24 * 30), decidedAt: ago(60 * 24 * 30) },
      { id: "k5", memberId: "alexander", status: "verified", reference: "VRF-86001", reason: "Membership", amount: 0, startedAt: ago(60 * 24 * 200), decidedAt: ago(60 * 24 * 200) },
      { id: "k6", memberId: "julien", status: "verified", reference: "VRF-86450", reason: "Order PO-5290", amount: 12000, startedAt: ago(60 * 24 * 120), decidedAt: ago(60 * 24 * 120) },
      { id: "k7", memberId: "victoria", status: "verified", reference: "VRF-87100", reason: "Order PO-5398", amount: 210000, startedAt: ago(60 * 24 * 21), decidedAt: ago(60 * 24 * 21) },
    ],
    sections: [
      { id: "s-plans", type: "plans", title: "Choose your plan", subtitle: "Shown until a member picks a plan", audience: "new", visible: true, itemIds: [] },
      { id: "s-requests", type: "requests", title: "Your requests", subtitle: "Active requests, newest first", audience: "members", visible: true, itemIds: [] },
      { id: "s-near", type: "near", title: "Near you", subtitle: "From the member's city, set in Cities", audience: "everyone", visible: true, itemIds: [] },
      { id: "s-collection", type: "collection", title: "The collection", subtitle: "Hand-picked pieces", audience: "everyone", visible: true, itemIds: ["nautilus", "daytona", "royaloak", "kelly"] },
      { id: "s-drops", type: "drops", title: "Holiday drops", subtitle: "Platinum and Black see these 48 hours early", audience: "members", visible: true, itemIds: ["aquanaut", "submariner"] },
      { id: "s-editorial", type: "editorial", title: "Christmas in Gstaad", subtitle: "Six chalets with ski-in, ski-out, still free for the holidays", audience: "everyone", visible: false, itemIds: ["chalet"], image: img("chalet") },
    ],
    campaigns: [
      { id: "c1", title: "Holiday drops are live", body: "Platinum and Black members see them first. Tap to look.", audience: "platinum", city: "All cities", link: "persimon://discover/drops", status: "scheduled", sendAt: inDays(2) },
      { id: "c2", title: "Christmas in Gstaad", body: "Six chalets still free for the holidays.", audience: "everyone", city: "All cities", link: "persimon://discover", status: "draft", sendAt: inDays(5) },
      { id: "c3", title: "Formula 1 weekend", body: "Terraces and yachts for race weekend are open for requests.", audience: "black", city: "Monaco", link: "persimon://ask", status: "sent", sendAt: ago(60 * 24 * 10), sent: 48, opens: 39 },
    ],
    replies: [
      { id: "r1", title: "Leave it with me", text: "Of course. Leave it with me." },
      { id: "r2", title: "Confirm tonight", text: "I'll confirm by tonight." },
      { id: "r3", title: "Quote coming", text: "I'm putting the quote together now. You'll have it within the hour." },
      { id: "r4", title: "Call you", text: "Happy to. I'll call you in five minutes." },
      { id: "r5", title: "Identity check", text: "For orders over € 10,000 we need a quick identity check. It takes about two minutes in the app." },
    ],
    activity: [
      { id: "a1", at: ago(6), by: null, text: "Nadia Kessler asked about Friday delivery", href: "/inbox/?id=patek" },
      { id: "a2", at: ago(18), by: null, text: "Layla Al Mansouri requested a desert villa for New Year's Eve", href: "/requests/?id=nye" },
      { id: "a3", at: ago(42), by: null, text: "Sofia Marchetti asked about a Birkin 30", href: "/inbox/?id=sofia" },
      { id: "a4", at: ago(60 * 3), by: "elena", text: "Elena sent a quote for the Nautilus 5711/1A", href: "/requests/?id=patek" },
      { id: "a5", at: ago(60 * 5), by: null, text: "Maya Chen joined, no plan yet", href: "/members/?id=maya" },
      { id: "a6", at: ago(60 * 7), by: "yasmin", text: "Yasmin sent a quote for a jet to Dubai", href: "/requests/?id=jet" },
    ],
    settings: {
      kycLimit: 10000, currency: "EUR", billingCurrency: "USD", supportEmail: "concierge@persimon.co", supportPhone: "+49 69 1234 5600",
      defaultCity: "Frankfurt", liveDemo: true, maintenance: false,
    },
  };
}
