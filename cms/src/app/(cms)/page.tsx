"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Bell, Check, ClipboardList, MessageCircle, Plus, ShieldCheck, Watch } from "lucide-react";
import { useMemo, useState } from "react";
import { useCms, useMe, useRole } from "@/lib/data/store";
import { Button, Card, HexAvatar, PageHeader, PlanBadge, StatCard, Status, cx } from "@/components/ui";
import { ago, eur, mins as dur, money, usd } from "@/lib/format";
import { useTick } from "@/lib/hooks";
import { canOpen } from "@/lib/access";
import type { PlanId } from "@/lib/data/types";

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };

export default function Home() {
  useTick();
  const router = useRouter();
  const me = useMe();
  const role = useRole();
  const s = useCms();
  const { conversations, requests, members, plans, kyc, orders, activity, staff } = s;
  const now = Date.now();

  const waiting = useMemo(() => conversations
    .filter((c) => c.status === "open" && c.messages.at(-1)?.from === "member")
    .map((c) => {
      const m = members.find((x) => x.id === c.memberId)!;
      const last = c.messages.at(-1)!;
      const mins = (now - +new Date(last.at)) / 60000;
      const sla = plans.find((p) => p.id === m?.plan)?.replyMinutes ?? 30;
      return { c, m, last, mins, late: mins > sla, sla };
    })
    .sort((a, b) => Number(b.late) - Number(a.late) || b.mins - a.mins), [conversations, members, plans, now]);

  const open = requests.filter((r) => r.status !== "delivered" && r.status !== "cancelled");
  const unassigned = open.filter((r) => !r.assigneeId);
  const pendingKyc = kyc.filter((k) => k.status === "pending");
  const active = members.filter((m) => m.plan && m.status !== "lapsed");
  const arr = active.reduce((t, m) => t + (plans.find((p) => p.id === m.plan)?.priceYearly ?? 0), 0);
  const late = waiting.filter((w) => w.late).length;
  const toCollect = orders.filter((o) => ["awaiting_kyc", "awaiting_payment", "deposit_paid"].includes(o.status));
  const todo = (canOpen(role, "inbox") ? waiting.length : 0) + (canOpen(role, "requests") ? unassigned.length : 0) + (canOpen(role, "verification") ? pendingKyc.length : 0);

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting()}, ${me?.name.split(" ")[0] ?? ""}`}
        subtitle={todo ? `${todo} ${todo === 1 ? "thing needs" : "things need"} you${late ? `, ${late} past the reply promise` : ""}.` : "You're all caught up."}
        actions={<QuickActions />}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Waiting for a reply" value={waiting.length} icon={<MessageCircle className="size-4" />}
          sub={late ? `${late} past the promise` : "All within the promise"} tone={late ? "red" : "green"} onClick={canOpen(role, "inbox") ? () => router.push("/inbox/") : undefined} />
        <StatCard label="Open requests" value={open.length} icon={<ClipboardList className="size-4" />}
          sub={`${unassigned.length} not assigned`} tone={unassigned.length ? "orange" : undefined} onClick={canOpen(role, "requests") ? () => router.push("/requests/") : undefined} />
        <StatCard label="Members with a plan" value={active.length} sub={`${members.filter((m) => !m.plan).length} new, no plan yet`} onClick={canOpen(role, "members") ? () => router.push("/members/") : undefined} />
        <StatCard label="Plan revenue, yearly" value={usd(arr)} sub={`${eur(open.filter((r) => r.status === "quoted").reduce((t, r) => t + r.amount, 0))} in open quotes`} />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {canOpen(role, "inbox") && (
            <Card title="Waiting for a reply" description="Longest wait first. Red means past the plan's reply promise." flush
              action={<Link href="/inbox/" className="text-[13px] font-medium text-tint">Open inbox</Link>}>
              <ul className="divide-y divide-[var(--color-edge)]">
                {waiting.map(({ c, m, last, mins, late, sla }) => (
                  <li key={c.id} className="flex items-center gap-3 px-5 py-3">
                    <HexAvatar name={m.name} plan={m.plan} size={30} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[14px]"><span className="truncate font-medium">{m.name}</span><span className="truncate text-ink-2">{c.title}</span></div>
                      <div className="truncate text-[13px] text-ink-2">“{last.text}”</div>
                    </div>
                    <Status tone={late ? "red" : "orange"} pulse={late}>{late ? `${dur(mins - sla)} over` : dur(mins)}</Status>
                    <Button size="sm" variant="primary" onClick={() => router.push(`/inbox/?id=${c.id}`)}>Reply</Button>
                  </li>
                ))}
                {!waiting.length && <Done text="No one is waiting." />}
              </ul>
            </Card>
          )}

          {canOpen(role, "requests") && (
            <Card title="Requests to assign" description="New requests nobody has picked up yet." flush
              action={<Link href="/requests/" className="text-[13px] font-medium text-tint">All requests</Link>}>
              <ul className="divide-y divide-[var(--color-edge)]">
                {unassigned.map((r) => {
                  const m = members.find((x) => x.id === r.memberId)!;
                  return (
                    <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                      <img src={r.image} alt="" className="size-9 rounded-[8px] object-cover" />
                      <Link href={`/requests/?id=${r.id}`} className="min-w-0 flex-1 hover:text-tint">
                        <div className="truncate text-[14px] font-medium">{r.title}</div>
                        <div className="truncate text-[13px] text-ink-2">{m.name} · {r.ref} · {ago(r.createdAt)} ago</div>
                      </Link>
                      <PlanBadge plan={m.plan} />
                      {me && <Button size="sm" onClick={() => s.assign("requests", r.id, me.id)}>Assign to me</Button>}
                    </li>
                  );
                })}
                {!unassigned.length && <Done text="Every request has an owner." />}
              </ul>
            </Card>
          )}

          {canOpen(role, "verification") && (
            <Card title="Identity checks to review" flush action={<Link href="/verification/" className="text-[13px] font-medium text-tint">All checks</Link>}>
              <ul className="divide-y divide-[var(--color-edge)]">
                {pendingKyc.map((k) => {
                  const m = members.find((x) => x.id === k.memberId)!;
                  return (
                    <li key={k.id} className="flex items-center gap-3 px-5 py-3">
                      <span className="grid size-9 place-items-center rounded-full bg-gold/10 text-gold"><ShieldCheck className="size-4" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-medium">{m.name}</div>
                        <div className="truncate text-[13px] text-ink-2">{k.reason} · {eur(k.amount)} · started {ago(k.startedAt)} ago</div>
                      </div>
                      <Button size="sm" variant="primary" icon={<Check className="size-3.5" />} onClick={() => s.decideKyc(k.id, "verified")}>Verify</Button>
                    </li>
                  );
                })}
                {!pendingKyc.length && <Done text="Nothing to review." />}
              </ul>
            </Card>
          )}

          {role === "editor" && <Drafts />}
        </div>

        <div className="space-y-4">
          <Card title="Members by plan">
            <PlanBars counts={(["gold", "platinum", "black"] as PlanId[]).map((p) => ({ plan: p, n: active.filter((m) => m.plan === p).length, price: plans.find((x) => x.id === p)!.priceYearly }))} />
          </Card>
          <Card title="New requests" description="Last 14 days">
            <RequestColumns dates={requests.map((r) => r.createdAt)} />
          </Card>
          {canOpen(role, "orders") && (
            <Card title="Waiting on payment" flush action={<Link href="/orders/" className="text-[13px] font-medium text-tint">Orders</Link>}>
              <ul className="divide-y divide-[var(--color-edge)]">
                {toCollect.map((o) => (
                  <li key={o.id}><Link href={`/orders/?id=${o.id}`} className="flex items-center gap-3 px-5 py-2.5 hover:bg-subtle">
                    <img src={o.image} alt="" className="size-8 rounded-[8px] object-cover" />
                    <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{o.title}</span><span className="block truncate text-[12px] text-ink-2">{members.find((m) => m.id === o.memberId)?.name}</span></span>
                    <span className="tabular text-[13px] font-medium">{money(o.total - o.paid)}</span>
                  </Link></li>
                ))}
              </ul>
            </Card>
          )}
          <Card title="Recent activity">
            <ol className="relative ml-1 border-l border-[var(--color-edge)] pl-4">
              {activity.slice(0, 7).map((a) => {
                const who = staff.find((x) => x.id === a.by);
                return (
                  <li key={a.id} className="relative pb-3 last:pb-0">
                    <span className={cx("absolute top-[7px] -left-[20.5px] size-2 rounded-full ring-4 ring-surface", who ? "bg-ink-3" : "bg-tint")} />
                    {a.href ? <Link href={a.href} className="text-[13px] hover:text-tint">{a.text}</Link> : <span className="text-[13px]">{a.text}</span>}
                    <div className="text-[12px] text-ink-3">{ago(a.at)} ago{who ? ` · ${who.name.split(" ")[0]}` : ""}</div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Done({ text }: { text: string }) {
  return <li className="flex items-center gap-2 px-5 py-4 text-[13px] text-ink-2"><span className="grid size-5 place-items-center rounded-full bg-green/10 text-green"><Check className="size-3" /></span>{text}</li>;
}

function QuickActions() {
  const router = useRouter();
  const role = useRole();
  return (
    <div className="flex flex-wrap gap-2">
      {canOpen(role, "notifications") && <Button icon={<Bell className="size-4" />} onClick={() => router.push("/notifications/?new=1")}>Notification</Button>}
      {canOpen(role, "products") && role !== "concierge" && <Button icon={<Watch className="size-4" />} onClick={() => router.push("/products/?new=1")}>Product</Button>}
      {canOpen(role, "requests") && <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => router.push("/requests/?new=1")}>New request</Button>}
    </div>
  );
}

/** For editors: unfinished content instead of conversations. */
function Drafts() {
  const { products, services, campaigns } = useCms();
  const items = [
    ...products.filter((p) => p.status === "draft").map((p) => ({ id: p.id, href: `/products/?id=${p.id}`, img: p.images[0], title: p.name, sub: `Product · ${p.brand}` })),
    ...services.filter((x) => x.status === "draft").map((x) => ({ id: x.id, href: `/services/?id=${x.id}`, img: x.image, title: x.name, sub: `Service · ${x.location}` })),
    ...campaigns.filter((c) => c.status === "draft").map((c) => ({ id: c.id, href: `/notifications/?id=${c.id}`, img: "", title: c.title, sub: "Notification" })),
  ];
  return (
    <Card title="Drafts to finish" flush>
      <ul className="divide-y divide-[var(--color-edge)]">
        {items.map((i) => (
          <li key={i.id}><Link href={i.href} className="flex items-center gap-3 px-5 py-3 hover:bg-subtle">
            {i.img ? <img src={i.img} alt="" className="size-9 rounded-[8px] object-cover" /> : <span className="grid size-9 place-items-center rounded-[8px] bg-tint/10 text-tint"><Bell className="size-4" /></span>}
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{i.title}</span><span className="text-[13px] text-ink-2">{i.sub}</span></span>
            <Status tone="orange">Draft</Status>
          </Link></li>
        ))}
        {!items.length && <Done text="No drafts. Everything is live." />}
      </ul>
    </Card>
  );
}

/** One hue for magnitude; the plan is named in the label, so colour never carries identity alone. */
function PlanBars({ counts }: { counts: { plan: PlanId; n: number; price: number }[] }) {
  const max = Math.max(1, ...counts.map((c) => c.n));
  const [hover, setHover] = useState<PlanId | null>(null);
  return (
    <div className="space-y-3" role="table" aria-label="Members by plan">
      {counts.map((c, i) => (
        <div key={c.plan} role="row" className="relative grid grid-cols-[84px_1fr_auto] items-center gap-3" onMouseEnter={() => setHover(c.plan)} onMouseLeave={() => setHover(null)}>
          <span role="rowheader"><PlanBadge plan={c.plan} size="md" /></span>
          <div className="relative h-5">
            <motion.div className="absolute inset-y-0.5 left-0 rounded-r-[4px] bg-tint" style={{ opacity: hover && hover !== c.plan ? 0.35 : 1 }}
              initial={{ width: 0 }} animate={{ width: `${(c.n / max) * 100}%` }} transition={{ delay: 0.1 + i * 0.06, type: "spring", stiffness: 120, damping: 20 }} />
          </div>
          <span role="cell" className="tabular w-6 text-right text-[14px] font-semibold">{c.n}</span>
          {hover === c.plan && (
            <div className="pointer-events-none absolute -top-9 left-[96px] z-10 rounded-[8px] bg-ink px-2.5 py-1.5 text-[12px] whitespace-nowrap text-white shadow-[var(--shadow-float)]">
              {c.n} {c.plan} members · {usd(c.n * c.price)} a year
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function RequestColumns({ dates }: { dates: string[] }) {
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (13 - i));
    return { d, n: dates.filter((x) => new Date(x).toDateString() === d.toDateString()).length };
  }), [dates]);
  const max = Math.max(2, ...days.map((x) => x.n));
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div>
      <div className="relative flex h-24 items-end gap-[2px] shadow-[inset_0_-1px_0_var(--color-line-strong)]">
        {days.map((x, i) => (
          <div key={i} className="relative flex h-full flex-1 items-end justify-center" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <motion.div className="w-full max-w-[14px] rounded-t-[4px] bg-tint" style={{ opacity: hover !== null && hover !== i ? 0.35 : 1 }}
              initial={{ height: 0 }} animate={{ height: x.n ? `${(x.n / max) * 100}%` : 2 }} transition={{ delay: i * 0.025, type: "spring", stiffness: 140, damping: 20 }} />
            {hover === i && (
              <div className="pointer-events-none absolute bottom-full z-10 mb-2 rounded-[8px] bg-ink px-2.5 py-1.5 text-[12px] whitespace-nowrap text-white shadow-[var(--shadow-float)]">
                {x.d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · {x.n} {x.n === 1 ? "request" : "requests"}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-ink-3"><span>{days[0].d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span><span>Today</span></div>
    </div>
  );
}
