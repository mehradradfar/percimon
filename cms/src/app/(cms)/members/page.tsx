"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { motion } from "motion/react";
import { useCms } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Avatar, Button, Field, HexAvatar, Input, PageHeader, PlanBadge, PLAN_COLORS, Search, Select, Status, Tabs, TagInput, Textarea, cx } from "@/components/ui";
import { Drawer, Modal } from "@/components/ui/sheet";
import { Group, SpecEditor, useDraft } from "@/components/catalog";
import { date, eur, money, usd } from "@/lib/format";
import { KYC_STATUS, ORDER_STATUS, REQUEST_STATUS } from "@/lib/status";
import type { Member, PlanId } from "@/lib/data/types";

type PlanFilter = "all" | PlanId | "none";

export default function Members() {
  const { members, staff } = useCms();
  const [id, setId] = useParam("id");
  const [plan, setPlan] = useState<PlanFilter>("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => members
    .filter((m) => plan === "all" || (plan === "none" ? !m.plan : m.plan === plan))
    .filter((m) => !q || `${m.name} ${m.email} ${m.city}`.toLowerCase().includes(q.toLowerCase())), [members, plan, q]);

  const exportCsv = () => {
    const rows = [["Name", "Email", "Phone", "City", "Plan", "Renews", "Member no.", "Identity"], ...list.map((m) => [m.name, m.email, m.phone, m.city, m.plan ?? "", m.renews ? date(m.renews) : "", m.memberNo, m.kyc])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "persimon-members.csv"; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      <PageHeader title="Members" subtitle={`${members.filter((m) => m.plan).length} with a plan · ${members.filter((m) => !m.plan).length} registered without one`}
        actions={<Button icon={<Download className="size-4" />} onClick={exportCsv}>Export</Button>} />
      <div className="card overflow-hidden">
        <Tabs value={plan} onChange={setPlan} tabs={[
          { value: "all", label: "All", count: members.length },
          { value: "gold", label: "Gold", count: members.filter((m) => m.plan === "gold").length },
          { value: "platinum", label: "Platinum", count: members.filter((m) => m.plan === "platinum").length },
          { value: "black", label: "Black", count: members.filter((m) => m.plan === "black").length },
          { value: "none", label: "No plan", count: members.filter((m) => !m.plan).length },
        ]} />
        <div className="flex items-center gap-3 px-4 py-3"><Search value={q} onChange={setQ} placeholder="Search by name, email or city" className="w-[320px]" /></div>
        <table className="w-full text-[14px]">
          <thead><tr><th className="th">Member</th><th className="th">Plan</th><th className="th hidden md:table-cell">City</th><th className="th hidden lg:table-cell">Concierge</th><th className="th">Identity</th><th className="th text-right">Renews</th></tr></thead>
          <tbody className="divide-y divide-[var(--color-edge)]">
            {list.map((m, i) => {
              const c = staff.find((x) => x.id === m.conciergeId);
              return (
                <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.015 }} onClick={() => setId(m.id)} className="row">
                  <td className="td"><div className="flex items-center gap-3"><HexAvatar name={m.name} plan={m.plan} size={32} /><div><div className="font-medium">{m.name}</div><div className="text-[12px] text-ink-2">{m.email}</div></div></div></td>
                  <td className="td">{m.plan ? <PlanBadge plan={m.plan} /> : <Status tone="orange">New, no plan</Status>}</td>
                  <td className="td hidden text-ink-2 md:table-cell">{m.city}</td>
                  <td className="td hidden lg:table-cell">{c ? <span className="flex items-center gap-2"><Avatar name={c.name} image={c.avatar} size={20} />{c.name.split(" ")[0]}</span> : <span className="text-ink-3">—</span>}</td>
                  <td className="td"><Status tone={KYC_STATUS[m.kyc].tone}>{KYC_STATUS[m.kyc].label}</Status></td>
                  <td className="td text-right">{m.renews ? (m.status === "lapsed" ? <Status tone="red">Lapsed {date(m.renews)}</Status> : <span className="text-ink-2">{date(m.renews)}</span>) : "—"}</td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <p className="px-5 py-8 text-center text-[13px] text-ink-2">No members match.</p>}
      </div>
      <MemberDrawer member={members.find((m) => m.id === id) ?? null} onClose={() => setId(null)} />
    </div>
  );
}

function MemberDrawer({ member, onClose }: { member: Member | null; onClose: () => void }) {
  const s = useCms();
  const { draft, set, dirty } = useDraft(member);
  const [planTo, setPlanTo] = useState<PlanId | "none" | null>(null);
  if (!draft) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const requests = s.requests.filter((r) => r.memberId === draft.id);
  const orders = s.orders.filter((o) => o.memberId === draft.id);
  const spend = orders.filter((o) => o.status !== "refunded").reduce((t, o) => t + o.paid, 0);
  const plan = s.plans.find((p) => p.id === draft.plan);

  return (
    <Drawer open={!!member} onClose={onClose} eyebrow={`Member ${draft.memberNo}`} title={draft.name} width={600}
      footer={<><div className="flex-1" /><Button onClick={onClose}>{dirty ? "Discard" : "Close"}</Button><Button variant="primary" disabled={!dirty} onClick={() => s.upsert("members", draft, `${draft.name} saved`)}>Save</Button></>}>
      <div className="relative overflow-hidden rounded-[14px] p-5 text-white shadow-[var(--shadow-card)]" style={{ background: plan ? `linear-gradient(135deg, ${PLAN_COLORS[plan.id][0]}, ${PLAN_COLORS[plan.id][1]})` : "linear-gradient(135deg,#F4EDEA,#E9DCD6)" }}>
        <div className={cx("flex items-start justify-between", !plan && "text-ink")}>
          <div>
            <div className="text-[11px] font-semibold tracking-[0.12em] uppercase opacity-80">{plan ? `◆ ${plan.name} member` : "Registered · no plan"}</div>
            <div className="mt-6 text-[20px] font-semibold tracking-[-0.02em]" style={{ color: plan ? PLAN_COLORS[plan.id][2] : undefined }}>{draft.name}</div>
            <div className="text-[13px] opacity-80">{plan ? `${usd(plan.priceYearly)} a year · renews ${draft.renews ? date(draft.renews) : "—"}` : `Joined ${date(draft.since)}`}</div>
          </div>
          <HexAvatar name={draft.name} plan={draft.plan} size={44} />
        </div>
      </div>

      <Group title="Plan" aside={<Button size="sm" onClick={() => setPlanTo(draft.plan ?? "gold")}>Change plan</Button>}>
        <p className="text-[13px] text-ink-2">Plans are subscriptions: spending more never changes a member&apos;s plan. Changes here apply straight away and show in the app.</p>
      </Group>

      <Group title="Contact">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Email"><Input value={draft.email} onChange={(e) => set({ email: e.target.value })} /></Field>
          <Field label="Phone"><Input value={draft.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
          <Field label="City"><Input value={draft.city} onChange={(e) => set({ city: e.target.value })} /></Field>
          <Field label="Concierge"><Select value={draft.conciergeId ?? ""} onChange={(v) => set({ conciergeId: v || null })} options={[{ value: "", label: "None" }, ...s.staff.filter((x) => x.role === "concierge").map((x) => ({ value: x.id, label: x.name }))]} /></Field>
        </div>
      </Group>

      <Group title="Identity">
        <div className="flex items-center justify-between">
          <Status tone={KYC_STATUS[draft.kyc].tone}>{KYC_STATUS[draft.kyc].label}</Status>
          <Link href="/verification/" className="text-[13px] font-medium text-tint">Identity checks</Link>
        </div>
      </Group>

      <Group title="Preferences"><SpecEditor value={draft.preferences} onChange={(preferences) => set({ preferences })} labelHint="Clothing" valueHint="M / 48" /></Group>
      <Group title="Interests"><TagInput value={draft.interests} onChange={(interests) => set({ interests })} placeholder="Add an interest" /></Group>
      <Group title="Team notes"><Textarea value={draft.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Only the team sees this" /></Group>

      <Group title="Requests" aside={<span className="text-[12px] text-ink-2">{requests.length}</span>}>
        <ul className="divide-y divide-line">
          {requests.map((r) => (
            <li key={r.id}><Link href={`/requests/?id=${r.id}`} className="flex items-center gap-3 py-2 hover:text-tint">
              <img src={r.image} alt="" className="size-9 rounded-[8px] object-cover" />
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{r.title}</span><span className="text-[12px] text-ink-2">{r.ref}</span></span>
              <Status tone={REQUEST_STATUS[r.status].tone}>{REQUEST_STATUS[r.status].label}</Status>
            </Link></li>
          ))}
          {!requests.length && <li className="py-2 text-[13px] text-ink-3">No requests yet</li>}
        </ul>
      </Group>
      <Group title="Orders" aside={<span className="text-[12px] text-ink-2">{money(spend)} paid in total</span>}>
        <ul className="divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id}><Link href={`/orders/?id=${o.id}`} className="flex items-center gap-3 py-2 hover:text-tint">
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{o.title}</span><span className="text-[12px] text-ink-2">{o.ref} · {date(o.createdAt)}</span></span>
              <span className="tabular text-[13px]">{eur(o.total)}</span>
              <Status tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Status>
            </Link></li>
          ))}
          {!orders.length && <li className="py-2 text-[13px] text-ink-3">No orders yet</li>}
        </ul>
      </Group>

      <Modal open={planTo !== null} onClose={() => setPlanTo(null)} title={`Change ${draft.name.split(" ")[0]}'s plan`} width={460}
        footer={<><Button onClick={() => setPlanTo(null)}>Cancel</Button><Button variant="primary" disabled={(planTo === "none" ? null : planTo) === draft.plan}
          onClick={() => { s.setPlan(draft.id, planTo === "none" ? null : planTo); setPlanTo(null); }}>Change plan</Button></>}>
        <div className="space-y-2">
          {[...s.plans, null].map((p) => {
            const v = p?.id ?? "none";
            const on = planTo === v;
            return (
              <button key={v} onClick={() => setPlanTo(v)} className={cx("flex w-full items-center gap-3 rounded-[12px] px-3 py-3 text-left transition", on ? "shadow-[inset_0_0_0_1.5px_var(--color-tint)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]")}>
                <HexAvatar name={draft.name} plan={p?.id ?? null} size={26} />
                <span className="flex-1"><span className="block text-[14px] font-medium">{p ? p.name : "No plan"}</span><span className="text-[12px] text-ink-2">{p ? `${usd(p.priceYearly)} a year` : "Member keeps the app but sees “Choose your plan”"}</span></span>
                {draft.plan === (p?.id ?? null) && <span className="text-[12px] text-ink-2">Current</span>}
              </button>
            );
          })}
        </div>
      </Modal>
    </Drawer>
  );
}
