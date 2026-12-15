"use client";

import { img } from "@/lib/asset";
import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight, ClipboardList, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useCms, useMe, useRole } from "@/lib/data/store";
import { HexAvatar, Kpi, PageHeader, PlanBadge, Section, Status, cx } from "@/components/ui";
import { ago, eur, money, usd } from "@/lib/format";
import { useTick } from "@/lib/hooks";
import { canOpen } from "@/lib/access";
import type { PlanId } from "@/lib/data/types";

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };

export default function Overview() {
  useTick();
  const me = useMe();
  const role = useRole();
  const { conversations, requests, members, plans, kyc, orders, activity, staff } = useCms();
  const now = Date.now();

  const waiting = useMemo(() => conversations
    .filter((c) => c.unread > 0)
    .map((c) => {
      const m = members.find((x) => x.id === c.memberId)!;
      const lastMember = [...c.messages].reverse().find((x) => x.from === "member");
      const mins = lastMember ? (now - +new Date(lastMember.at)) / 60000 : 0;
      const sla = plans.find((p) => p.id === m?.plan)?.replyMinutes ?? 30;
      return { c, m, mins, late: mins > sla, sla };
    })
    .sort((a, b) => b.mins - a.mins), [conversations, members, plans, now]);

  const open = requests.filter((r) => r.status !== "delivered" && r.status !== "cancelled");
  const unassigned = open.filter((r) => !r.assigneeId);
  const pendingKyc = kyc.filter((k) => k.status === "pending");
  const active = members.filter((m) => m.plan && m.status !== "lapsed");
  const arr = active.reduce((s, m) => s + (plans.find((p) => p.id === m.plan)?.priceYearly ?? 0), 0);
  const noPlan = members.filter((m) => !m.plan).length;
  const pipeline = open.filter((r) => r.status === "quoted").reduce((s, r) => s + r.amount, 0);
  const late = waiting.filter((w) => w.late).length;

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting()}, ${me?.name.split(" ")[0] ?? ""}`}
        subtitle={waiting.length ? `${waiting.length} ${waiting.length === 1 ? "member is" : "members are"} waiting for a reply${late ? `, ${late} past the reply promise` : ""}.` : "Every member has a reply. Nicely done."}
      />

      <div className="mb-12 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-4">
        {[
          <Kpi key="w" label="Waiting for a reply" value={waiting.length} sub={late ? `${late} past the promise` : "All within the promise"} tone={late ? "red" : "green"} />,
          <Kpi key="r" label="Open requests" value={open.length} sub={`${unassigned.length} not assigned yet`} tone={unassigned.length ? "orange" : undefined} />,
          <Kpi key="m" label="Members" value={active.length} sub={`${noPlan} new, no plan yet`} />,
          <Kpi key="a" label="Plan revenue, yearly" value={usd(arr)} sub={`${eur(pipeline)} in open quotes`} />,
        ].map((k, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.4, ease: [0.32, 0.72, 0, 1] }}>{k}</motion.div>
        ))}
      </div>

      <div className="grid gap-x-14 lg:grid-cols-[1.25fr_1fr]">
        <div>
          {!canOpen(role, "inbox") && <Drafts />}
          {canOpen(role, "inbox") && <Section title="Needs you now" action={canOpen(role, "inbox") ? <Link href="/inbox/" className="text-[13px] font-medium text-tint">Open inbox</Link> : undefined}>
            <ul className="divide-y divide-line">
              {canOpen(role, "inbox") && waiting.map(({ c, m, mins, late, sla }) => (
                <Row key={c.id} href={`/inbox/?id=${c.id}`} icon={<HexAvatar name={m.name} plan={m.plan} size={30} />}
                  title={<>{m.name} <span className="font-normal text-ink-2">· {c.title}</span></>}
                  sub={[...c.messages].reverse().find((x) => x.from === "member")?.text}
                  meta={<Status tone={late ? "red" : "orange"} pulse={late}>{late ? `${Math.round(mins - sla)}m over` : `${Math.round(mins)}m waiting`}</Status>} />
              ))}
              {canOpen(role, "requests") && unassigned.map((r) => {
                const m = members.find((x) => x.id === r.memberId)!;
                return <Row key={r.id} href={`/requests/?id=${r.id}`} icon={<Glyph><ClipboardList className="size-4" /></Glyph>}
                  title={<>{r.title} <span className="font-normal text-ink-2">· {r.ref}</span></>} sub={`${m.name} · not assigned`}
                  meta={<span className="text-[12px] text-ink-2">{ago(r.createdAt)}</span>} />;
              })}
              {canOpen(role, "verification") && pendingKyc.map((k) => {
                const m = members.find((x) => x.id === k.memberId)!;
                return <Row key={k.id} href="/verification/" icon={<Glyph><ShieldCheck className="size-4" /></Glyph>}
                  title={<>Identity check <span className="font-normal text-ink-2">· {m.name}</span></>} sub={`${k.reason} · ${eur(k.amount)}`}
                  meta={<span className="text-[12px] text-ink-2">{ago(k.startedAt)}</span>} />;
              })}
              {!waiting.length && !unassigned.length && !pendingKyc.length && <li className="py-6 text-[14px] text-ink-2">Nothing waiting.</li>}
            </ul>
          </Section>}

          <Section title="Recent activity">
            <ol className="relative ml-1.5 border-l border-line pl-5">
              {activity.slice(0, 8).map((a) => {
                const who = staff.find((s) => s.id === a.by);
                const body = <><span className="text-[14px]">{a.text}</span><span className="ml-2 text-[12px] text-ink-3">{ago(a.at)}{who ? ` · ${who.name.split(" ")[0]}` : ""}</span></>;
                return (
                  <li key={a.id} className="relative pb-4 last:pb-0">
                    <span className={cx("absolute top-[7px] -left-[24.5px] size-2 rounded-full ring-4 ring-white", who ? "bg-ink-3" : "bg-tint")} />
                    {a.href ? <Link href={a.href} className="hover:text-tint">{body}</Link> : body}
                  </li>
                );
              })}
            </ol>
          </Section>
        </div>

        <div>
          <Section title="Members by plan" action={canOpen(role, "members") ? <Link href="/members/" className="text-[13px] font-medium text-tint">All members</Link> : undefined}>
            <PlanBars counts={(["gold", "platinum", "black"] as PlanId[]).map((p) => ({ plan: p, n: active.filter((m) => m.plan === p).length, price: plans.find((x) => x.id === p)!.priceYearly }))} />
          </Section>
          <Section title="New requests, last 14 days">
            <RequestColumns dates={requests.map((r) => r.createdAt)} />
          </Section>
          {canOpen(role, "orders") && (
            <Section title="Waiting on payment">
              <ul className="divide-y divide-line">
                {orders.filter((o) => o.status === "awaiting_kyc" || o.status === "awaiting_payment" || o.status === "deposit_paid").map((o) => (
                  <Row key={o.id} href={`/orders/?id=${o.id}`} icon={<img src={o.image} alt="" className="size-8 rounded-[8px] object-cover" />}
                    title={o.title} sub={`${members.find((m) => m.id === o.memberId)?.name} · ${o.ref}`}
                    meta={<span className="tabular text-[13px] font-medium">{money(o.total - o.paid)}</span>} />
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}

/** For editors: unfinished content instead of conversations. */
function Drafts() {
  const { products, services, campaigns } = useCms();
  const items = [
    ...products.filter((p) => p.status === "draft").map((p) => ({ id: p.id, href: `/products/?id=${p.id}`, img: p.images[0], title: p.name, sub: `Product draft · ${p.brand}` })),
    ...services.filter((x) => x.status === "draft").map((x) => ({ id: x.id, href: `/services/?id=${x.id}`, img: x.image, title: x.name, sub: `Service draft · ${x.location}` })),
    ...campaigns.filter((c) => c.status === "draft").map((c) => ({ id: c.id, href: `/notifications/?id=${c.id}`, img: img("yacht"), title: c.title, sub: "Notification draft" })),
  ];
  return (
    <Section title="Drafts to finish">
      <ul className="divide-y divide-line">
        {items.map((i) => <Row key={i.id} href={i.href} icon={<img src={i.img} alt="" className="size-8 rounded-[8px] object-cover" />} title={i.title} sub={i.sub} />)}
        {!items.length && <li className="py-6 text-[14px] text-ink-2">No drafts. Everything is live.</li>}
      </ul>
    </Section>
  );
}

function Glyph({ children }: { children: React.ReactNode }) {
  return <span className="grid size-8 place-items-center rounded-full text-tint shadow-[inset_0_0_0_1px_rgb(137_52_28/.22)]">{children}</span>;
}

function Row({ href, icon, title, sub, meta }: { href: string; icon: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; meta?: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 py-3">
        <span className="flex w-8 shrink-0 justify-center">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium group-hover:text-tint">{title}</span>
          {sub && <span className="block truncate text-[13px] text-ink-2">{sub}</span>}
        </span>
        {meta}
        <ChevronRight className="size-4 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-tint" />
      </Link>
    </li>
  );
}

/** One hue (the tint) for magnitude; the plan is named in the label, so colour never carries identity alone. */
function PlanBars({ counts }: { counts: { plan: PlanId; n: number; price: number }[] }) {
  const max = Math.max(1, ...counts.map((c) => c.n));
  const [hover, setHover] = useState<PlanId | null>(null);
  return (
    <div className="space-y-3.5" role="table" aria-label="Members by plan">
      {counts.map((c, i) => (
        <div key={c.plan} role="row" className="relative grid grid-cols-[86px_1fr_auto] items-center gap-3" onMouseEnter={() => setHover(c.plan)} onMouseLeave={() => setHover(null)}>
          <span role="rowheader"><PlanBadge plan={c.plan} size="md" /></span>
          <div className="relative h-6">
            <motion.div className="absolute inset-y-1 left-0 rounded-r-[4px] bg-tint" style={{ opacity: hover && hover !== c.plan ? 0.35 : 1 }}
              initial={{ width: 0 }} animate={{ width: `${(c.n / max) * 100}%` }} transition={{ delay: 0.1 + i * 0.06, type: "spring", stiffness: 120, damping: 20 }} />
          </div>
          <span role="cell" className="tabular w-8 text-right text-[14px] font-semibold">{c.n}</span>
          {hover === c.plan && (
            <div className="pointer-events-none absolute -top-9 left-[100px] z-10 rounded-[8px] bg-ink px-2.5 py-1.5 text-[12px] whitespace-nowrap text-white shadow-[var(--shadow-float)]">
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
    const n = dates.filter((x) => new Date(x).toDateString() === d.toDateString()).length;
    return { d, n };
  }), [dates]);
  const max = Math.max(2, ...days.map((x) => x.n));
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div>
      <div className="relative flex h-28 items-end gap-[2px] shadow-[inset_0_-0.5px_0_var(--color-line-strong)]">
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
      <div className="mt-1.5 flex justify-between text-[11px] text-ink-3">
        <span>{days[0].d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span><span>Today</span>
      </div>
    </div>
  );
}

