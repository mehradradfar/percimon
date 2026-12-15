import type { Role } from "./data/types";

export type Area =
  | "overview" | "inbox" | "requests" | "members" | "orders" | "verification"
  | "products" | "services" | "cities" | "content" | "notifications"
  | "plans" | "team" | "settings";

/** What each role can open. Admin sees everything. */
const AREAS: Record<Role, Area[] | "all"> = {
  admin: "all",
  concierge: ["overview", "inbox", "requests", "members", "orders", "verification", "products", "services"],
  editor: ["overview", "products", "services", "cities", "content", "notifications", "plans"],
};

/** Areas a role can see but not change. */
const READ_ONLY: Partial<Record<Role, Area[]>> = {
  concierge: ["products", "services", "orders"],
  editor: ["plans"],
};

export const canOpen = (role: Role, area: Area) => AREAS[role] === "all" || (AREAS[role] as Area[]).includes(area);
export const canEdit = (role: Role, area: Area) => canOpen(role, area) && !(READ_ONLY[role] ?? []).includes(area);

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", concierge: "Concierge", editor: "Editor" };
export const ROLE_INFO: Record<Role, string> = {
  admin: "Everything, including plans, team and settings",
  concierge: "Inbox, requests, members, orders and identity checks",
  editor: "Products, services, cities, home content and notifications",
};
