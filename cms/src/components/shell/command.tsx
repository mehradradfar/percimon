"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowUpRight, ClipboardList, ConciergeBell, CornerDownLeft, Search, Users, Watch } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { canOpen, type Area } from "@/lib/access";
import { cx } from "@/components/ui";

type Hit = { id: string; group: string; label: string; sub?: string; href: string; icon: React.ReactNode };

const PAGES: [string, string, Area][] = [
  ["Overview", "/", "overview"], ["Inbox", "/inbox/", "inbox"], ["Requests", "/requests/", "requests"], ["Members", "/members/", "members"],
  ["Orders", "/orders/", "orders"], ["Identity checks", "/verification/", "verification"], ["Products", "/products/", "products"],
  ["Services", "/services/", "services"], ["Cities", "/cities/", "cities"], ["Home content", "/content/", "content"],
  ["Notifications", "/notifications/", "notifications"], ["Plans", "/plans/", "plans"], ["Team", "/team/", "team"], ["Settings", "/settings/", "settings"],
];

/** ⌘K: jump to any page, member, request, product or service. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const router = useRouter();
  const role = useRole();
  const { members, requests, products, services } = useCms();

  const hits = useMemo<Hit[]>(() => {
    const t = q.trim().toLowerCase();
    const m = (...s: (string | undefined)[]) => !t || s.some((x) => x?.toLowerCase().includes(t));
    const out: Hit[] = [];
    PAGES.filter(([l, , a]) => canOpen(role, a) && m(l)).slice(0, t ? 4 : 6).forEach(([l, h]) => out.push({ id: "p" + h, group: "Go to", label: l, href: h, icon: <ArrowUpRight className="size-4" /> }));
    if (t) {
      if (canOpen(role, "members")) members.filter((x) => m(x.name, x.email, x.city)).slice(0, 4).forEach((x) => out.push({ id: "m" + x.id, group: "Members", label: x.name, sub: x.city, href: `/members/?id=${x.id}`, icon: <Users className="size-4" /> }));
      if (canOpen(role, "requests")) requests.filter((x) => m(x.title, x.ref)).slice(0, 4).forEach((x) => out.push({ id: "r" + x.id, group: "Requests", label: x.title, sub: x.ref, href: `/requests/?id=${x.id}`, icon: <ClipboardList className="size-4" /> }));
      if (canOpen(role, "products")) products.filter((x) => m(x.name, x.brand)).slice(0, 4).forEach((x) => out.push({ id: "pr" + x.id, group: "Products", label: x.name, sub: x.brand, href: `/products/?id=${x.id}`, icon: <Watch className="size-4" /> }));
      if (canOpen(role, "services")) services.filter((x) => m(x.name, x.location)).slice(0, 4).forEach((x) => out.push({ id: "s" + x.id, group: "Services", label: x.name, sub: x.location, href: `/services/?id=${x.id}`, icon: <ConciergeBell className="size-4" /> }));
    }
    return out;
  }, [q, role, members, requests, products, services]);

  const go = (h?: Hit) => { if (!h) return; router.push(h.href); onClose(); setQ(""); };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild><motion.div className="fixed inset-0 z-40 bg-black/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} /></Dialog.Overlay>
            <Dialog.Content asChild aria-describedby={undefined}>
              <motion.div className="fixed top-[14vh] left-1/2 z-50 w-[min(600px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[18px] bg-white shadow-[var(--shadow-pop)] outline-none"
                initial={{ opacity: 0, scale: 0.97, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ type: "spring", stiffness: 520, damping: 38 }}>
                <Dialog.Title className="sr-only">Search</Dialog.Title>
                <div className="flex items-center gap-3 px-5 shadow-[inset_0_-0.5px_0_var(--color-line)]">
                  <Search className="size-5 text-ink-3" />
                  <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder="Search members, requests, products…"
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") { e.preventDefault(); setI((n) => Math.min(n + 1, hits.length - 1)); }
                      if (e.key === "ArrowUp") { e.preventDefault(); setI((n) => Math.max(n - 1, 0)); }
                      if (e.key === "Enter") go(hits[i]);
                    }}
                    className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-3" />
                </div>
                <div className="scroll-thin max-h-[52vh] overflow-y-auto p-2">
                  {!hits.length && <div className="px-3 py-8 text-center text-[13px] text-ink-2">No results for “{q}”</div>}
                  {hits.map((h, n) => (
                    <div key={h.id}>
                      {(n === 0 || hits[n - 1].group !== h.group) && <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.06em] text-ink-3 uppercase">{h.group}</div>}
                      <button onMouseMove={() => setI(n)} onClick={() => go(h)}
                        className={cx("flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left", n === i && "bg-tint-wash")}>
                        <span className={cx("text-ink-3", n === i && "text-tint")}>{h.icon}</span>
                        <span className="flex-1 truncate text-[14px]">{h.label}{h.sub && <span className="ml-2 text-ink-3">{h.sub}</span>}</span>
                        {n === i && <CornerDownLeft className="size-4 text-ink-3" />}
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
