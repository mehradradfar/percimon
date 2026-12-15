/**
 * Persimon data model, shared by the CMS and the Flutter app.
 *
 * Each interface maps 1:1 to a future AWS Amplify (Gen 2) `a.model()`:
 * ids are strings, dates are ISO strings, and relations are stored as ids
 * (memberId, cityId, …) so they become `a.belongsTo` / `a.hasMany` later.
 */

export type ID = string;
export type ISODate = string;

export type PlanId = "gold" | "platinum" | "black";
export type Role = "admin" | "concierge" | "editor";
export type Publish = "published" | "draft" | "hidden";
/** Who can see an item in the app. Plans unlock everything below them. */
export type Access = "all" | "platinum" | "black";

export interface Plan {
  id: PlanId;
  name: string;
  priceYearly: number; // USD, billed yearly
  services: string[]; // shown on the plan card in the app
  replyMinutes: number; // concierge reply promise
  /** Hexagon / card colours: light, dark, ink */
  colors: [string, string, string];
  order: number;
}

export interface City {
  id: ID;
  name: string;
  country: string;
  enabled: boolean;
  image: string;
  /** Services and events shown under "Near you", in order. */
  nearIds: ID[];
}

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  id: ID;
  name: string;
  brand: string;
  category: string;
  price: number; // EUR, 0 = price on request
  images: string[];
  tags: string[];
  specs: Spec[];
  blurb: string;
  status: Publish;
  access: Access;
  featured: boolean;
  stock: number;
  updatedAt: ISODate;
}

export type ServiceKind = "service" | "event";

export interface Service {
  id: ID;
  kind: ServiceKind;
  name: string;
  category: string; // Dining, Stay, Transport, Shopping, Experience
  cityId: ID | null;
  location: string; // label shown in the app, e.g. "Rheingau · 40 min"
  meta: string; // "Tonight · 8 seats"
  priceFrom: number; // EUR, 0 = included
  priceLabel: string; // "From € 380 pp"
  unit: string; // Guests, Nights, Hours, Days
  defaultQty: number;
  includes: string[];
  image: string;
  status: Publish;
  access: Access;
  /** Plans that get it complimentary. */
  complimentaryFor: PlanId[];
  updatedAt: ISODate;
}

export type KycStatus = "none" | "pending" | "verified" | "rejected";
export type MemberStatus = "active" | "new" | "lapsed";

export interface Member {
  id: ID;
  name: string;
  email: string;
  phone: string;
  city: string;
  plan: PlanId | null; // null = registered, no plan yet
  renews: ISODate | null;
  memberNo: string;
  since: ISODate;
  status: MemberStatus;
  kyc: KycStatus;
  conciergeId: ID | null;
  interests: string[];
  preferences: Spec[]; // sizes, dietary, cuisine…
  notes: string; // internal, never shown to the member
  avatar?: string;
}

export interface Staff {
  id: ID;
  name: string;
  email: string;
  role: Role;
  title: string;
  avatar?: string;
  online: boolean;
}

export type RequestStatus = "requested" | "quoted" | "paid" | "delivered" | "cancelled";
export const REQUEST_STEPS: RequestStatus[] = ["requested", "quoted", "paid", "delivered"];

export interface TimelineEntry {
  at: ISODate;
  text: string;
  by?: ID; // staff id
}

export interface Request {
  id: ID;
  ref: string; // PR-2038
  memberId: ID;
  title: string;
  kind: string; // Product, Travel, Dining, Transport, Event
  status: RequestStatus;
  image: string;
  itemId?: ID; // product or service
  amount: number; // quoted total, EUR
  assigneeId: ID | null;
  conversationId: ID | null;
  when: string;
  budget: string;
  details: string;
  createdAt: ISODate;
  updatedAt: ISODate;
  timeline: TimelineEntry[];
}

export type MessageKind = "text" | "quote" | "item" | "note";

export interface Message {
  id: ID;
  from: "member" | "staff" | "system";
  staffId?: ID;
  kind: MessageKind;
  text: string;
  at: ISODate;
  quote?: { title: string; amount: number; validUntil: string };
  itemId?: ID;
}

export interface Conversation {
  id: ID;
  memberId: ID;
  title: string;
  image?: string;
  requestId: ID | null;
  assigneeId: ID | null;
  status: "open" | "closed";
  unread: number; // messages the team hasn't read
  messages: Message[];
}

export type OrderStatus = "awaiting_kyc" | "awaiting_payment" | "deposit_paid" | "paid" | "refunded";

export interface Order {
  id: ID;
  ref: string;
  memberId: ID;
  requestId: ID | null;
  title: string;
  image: string;
  total: number;
  paid: number;
  method: string;
  status: OrderStatus;
  createdAt: ISODate;
}

export interface KycCheck {
  id: ID;
  memberId: ID;
  status: Exclude<KycStatus, "none">;
  reference: string;
  reason: string;
  amount: number;
  startedAt: ISODate;
  decidedAt?: ISODate;
  note?: string;
}

export type SectionType = "plans" | "requests" | "near" | "collection" | "drops" | "editorial";

export interface HomeSection {
  id: ID;
  type: SectionType;
  title: string;
  subtitle: string;
  audience: "everyone" | "members" | "new";
  visible: boolean;
  itemIds: ID[]; // collection, drops, editorial
  image?: string;
}

export interface Campaign {
  id: ID;
  title: string;
  body: string;
  audience: "everyone" | "new" | PlanId;
  city: string; // "All cities" or a city name
  link: string;
  status: "draft" | "scheduled" | "sent";
  sendAt: ISODate;
  opens?: number;
  sent?: number;
}

export interface SavedReply {
  id: ID;
  title: string;
  text: string;
}

export interface Activity {
  id: ID;
  at: ISODate;
  by: ID | null; // staff id, null = member/system
  text: string;
  href?: string;
}

export interface Settings {
  kycLimit: number; // EUR
  currency: string;
  billingCurrency: string;
  supportEmail: string;
  supportPhone: string;
  defaultCity: string;
  liveDemo: boolean; // simulate members replying
  maintenance: boolean;
}

export interface DB {
  plans: Plan[];
  cities: City[];
  products: Product[];
  services: Service[];
  members: Member[];
  staff: Staff[];
  requests: Request[];
  conversations: Conversation[];
  orders: Order[];
  kyc: KycCheck[];
  sections: HomeSection[];
  campaigns: Campaign[];
  replies: SavedReply[];
  activity: Activity[];
  settings: Settings;
}

export type Collection = Exclude<keyof DB, "settings">;
