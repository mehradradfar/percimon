"use client";

import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import { seed } from "./seed";
import { backend } from "./backend";
import type { Collection, DB, Message, Request, RequestStatus, Role, Settings, KycCheck, PlanId } from "./types";

type Item<C extends Collection> = DB[C][number];

export interface CmsState extends DB {
  /** Signed-in staff member (mock sign-in until Cognito exists). */
  session: { staffId: string; viewAs: Role | null } | null;
  toasts: { id: string; text: string; tone?: "ok" | "info" }[];
  /** Conversation where the member is typing (live demo / future subscription). */
  typing: string | null;
  setTyping: (id: string | null) => void;

  signIn: (staffId: string) => void;
  signOut: () => void;
  viewAs: (role: Role | null) => void;

  upsert: <C extends Collection>(c: C, item: Item<C>, log?: string) => void;
  remove: <C extends Collection>(c: C, id: string, log?: string) => void;
  reorder: <C extends Collection>(c: C, ids: string[]) => void;
  setSettings: (patch: Partial<Settings>) => void;

  sendMessage: (conversationId: string, m: Omit<Message, "id" | "at">) => void;
  markRead: (conversationId: string) => void;
  moveRequest: (id: string, status: RequestStatus) => void;
  assign: (requestOrConversation: "requests" | "conversations", id: string, staffId: string | null) => void;
  setPlan: (memberId: string, plan: PlanId | null) => void;
  decideKyc: (id: string, status: KycCheck["status"], note?: string) => void;

  toast: (text: string, tone?: "ok" | "info") => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
}

const uid = (p = "") => p + Math.random().toString(36).slice(2, 9);
const now = () => new Date().toISOString();

/** localStorage can throw (private mode, sandboxed frames), so every call is guarded. */
const safeStorage: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  setItem: (k, v) => { try { localStorage.setItem(k, v); } catch { /* quota or blocked */ } },
  removeItem: (k) => { try { localStorage.removeItem(k); } catch { /* blocked */ } },
};

export const useCms = create<CmsState>()(
  persist(
    (set, get) => {
      const log = (text: string, href?: string) =>
        set((s) => ({ activity: [{ id: uid("a"), at: now(), by: s.session?.staffId ?? null, text, href }, ...s.activity].slice(0, 80) }));

      return {
        ...seed(),
        session: null,
        toasts: [],
        typing: null,
        setTyping: (typing) => set({ typing }),

        signIn: (staffId) => set({ session: { staffId, viewAs: null } }),
        signOut: () => set({ session: null }),
        viewAs: (role) => set((s) => (s.session ? { session: { ...s.session, viewAs: role } } : {})),

        upsert: (c, item, text) => {
          set((s) => {
            const list = s[c] as Item<typeof c>[];
            const i = list.findIndex((x) => x.id === item.id);
            const next = i < 0 ? [item, ...list] : list.map((x) => (x.id === item.id ? item : x));
            return { [c]: next } as Partial<CmsState>;
          });
          void backend.save(c, item);
          if (text) { log(text); get().toast(text); }
        },
        remove: (c, id, text) => {
          set((s) => ({ [c]: (s[c] as Item<typeof c>[]).filter((x) => x.id !== id) }) as Partial<CmsState>);
          // Keep references tidy: deleted items leave city lists and home sections too.
          if (c === "services") set((s) => ({ cities: s.cities.map((x) => ({ ...x, nearIds: x.nearIds.filter((n) => n !== id) })) }));
          if (c === "services" || c === "products") set((s) => ({ sections: s.sections.map((x) => ({ ...x, itemIds: x.itemIds.filter((n) => n !== id) })) }));
          void backend.remove(c, id);
          if (text) { log(text); get().toast(text); }
        },
        reorder: (c, ids) => {
          set((s) => {
            const list = s[c] as Item<typeof c>[];
            const byId = new Map(list.map((x) => [x.id, x]));
            const ordered = ids.map((id) => byId.get(id)!).filter(Boolean);
            const rest = list.filter((x) => !ids.includes(x.id));
            return { [c]: [...ordered, ...rest] } as Partial<CmsState>;
          });
        },
        setSettings: (patch) => {
          set((s) => ({ settings: { ...s.settings, ...patch } }));
          void backend.saveSettings(get().settings);
        },

        sendMessage: (conversationId, m) => {
          const message: Message = { ...m, id: uid("m"), at: now() };
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === conversationId ? { ...c, messages: [...c.messages, message], unread: m.from === "member" ? c.unread + 1 : 0, status: m.from === "member" ? "open" : c.status } : c),
          }));
          void backend.sendMessage(conversationId, message);
          if (m.kind === "quote" && m.quote) {
            const conv = get().conversations.find((c) => c.id === conversationId);
            const r = conv?.requestId ? get().requests.find((x) => x.id === conv.requestId) : undefined;
            if (r) {
              get().upsert("requests", {
                ...r, status: r.status === "requested" ? "quoted" : r.status, amount: m.quote.amount, updatedAt: now(),
                timeline: [...r.timeline, { at: now(), text: `Quote sent · € ${m.quote.amount.toLocaleString("en-US")}`, by: get().session?.staffId }],
              });
            }
          }
        },
        markRead: (id) => set((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? { ...c, unread: 0 } : c)) })),

        moveRequest: (id, status) => {
          const r = get().requests.find((x) => x.id === id);
          if (!r || r.status === status) return;
          const label: Record<RequestStatus, string> = { requested: "Moved back to Requested", quoted: "Marked as quoted", paid: "Marked as paid", delivered: "Marked as delivered", cancelled: "Cancelled" };
          const next: Request = { ...r, status, updatedAt: now(), timeline: [...r.timeline, { at: now(), text: label[status], by: get().session?.staffId }] };
          get().upsert("requests", next);
          log(`${r.ref} ${label[status].toLowerCase()}`, `/requests/?id=${id}`);
          get().toast(`${r.ref} · ${label[status]}`);
        },
        assign: (c, id, staffId) => {
          set((s) => ({ [c]: (s[c] as { id: string; assigneeId: string | null }[]).map((x) => (x.id === id ? { ...x, assigneeId: staffId } : x)) }) as Partial<CmsState>);
          const who = get().staff.find((x) => x.id === staffId)?.name.split(" ")[0] ?? "nobody";
          get().toast(`Assigned to ${who}`);
        },
        setPlan: (memberId, plan) => {
          const mbr = get().members.find((x) => x.id === memberId);
          if (!mbr) return;
          const renews = plan ? new Date(Date.now() + 365 * 86_400_000).toISOString() : null;
          get().upsert("members", { ...mbr, plan, renews: mbr.plan && plan ? mbr.renews : renews, status: plan ? "active" : "new" });
          const text = plan ? `${mbr.name} is now ${plan[0].toUpperCase() + plan.slice(1)}` : `${mbr.name}'s plan was removed`;
          log(text, `/members/?id=${memberId}`);
          get().toast(text);
        },
        decideKyc: (id, status, note) => {
          const k = get().kyc.find((x) => x.id === id);
          if (!k) return;
          get().upsert("kyc", { ...k, status, note: note ?? k.note, decidedAt: now() });
          const mbr = get().members.find((x) => x.id === k.memberId);
          if (mbr) get().upsert("members", { ...mbr, kyc: status });
          if (status === "verified") {
            set((s) => ({ orders: s.orders.map((o) => (o.memberId === k.memberId && o.status === "awaiting_kyc" ? { ...o, status: "awaiting_payment" } : o)) }));
          }
          const text = `${mbr?.name ?? "Member"} ${status === "verified" ? "verified" : status === "rejected" ? "not verified" : "pending"}`;
          log(text, "/verification/");
          get().toast(text);
        },

        toast: (text, tone = "ok") => {
          const id = uid("t");
          set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }));
          setTimeout(() => get().dismissToast(id), 3200);
        },
        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
        resetDemo: () => set({ ...seed(), toasts: [] }),
      };
    },
    {
      name: "persimon-cms",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ toasts: _t, typing: _y, ...rest }) => rest,
      skipHydration: true,
    },
  ),
);

/** Role the UI is rendered for: the "view as" override, else the signed-in role. */
export function useRole(): Role {
  return useCms((s) => {
    if (!s.session) return "admin";
    return s.session.viewAs ?? s.staff.find((x) => x.id === s.session!.staffId)?.role ?? "admin";
  });
}

export function useMe() {
  return useCms((s) => s.staff.find((x) => x.id === s.session?.staffId));
}

export { uid };
