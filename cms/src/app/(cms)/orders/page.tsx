"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Button, Field, HexAvatar, Input, Kpi, PageHeader, Search, Segmented, Status } from "@/components/ui";
import { Confirm, Drawer, Modal } from "@/components/ui/sheet";
import { canEdit } from "@/lib/access";
import { date, eur, money } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/status";
import type { Order, OrderStatus } from "@/lib/data/types";

type F = "all" | "open" | "paid" | "refunded";

export default function Orders() {
  const { orders, members } = useCms();
  const [id, setId] = useParam("id");
  const [f, setF] = useState<F>("all");
  const [q, setQ] = useState("");
  const open = (o: Order) => o.status === "awaiting_kyc" || o.status === "awaiting_payment" || o.status === "deposit_paid";
  const list = useMemo(() => orders
    .filter((o) => f === "all" || (f === "open" ? open(o) : o.status === f))
    .filter((o) => { const m = members.find((x) => x.id === o.memberId); return !q || `${o.title} ${o.ref} ${m?.name}`.toLowerCase().includes(q.toLowerCase()); })
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [orders, f, q, members]);
  const month = orders.filter((o) => o.status !== "refunded" && Date.now() - +new Date(o.createdAt) < 30 * 86400000);

  return (
    <div>
      <PageHeader title="Orders" subtitle="Payments for products and services. Amounts are in euros." />
      <div className="mb-10 grid grid-cols-3 gap-8">
        <Kpi label="Paid, last 30 days" value={money(month.reduce((s, o) => s + o.paid, 0))} />
        <Kpi label="Still to collect" value={money(orders.filter(open).reduce((s, o) => s + o.total - o.paid, 0))} sub={`${orders.filter(open).length} orders`} />
        <Kpi label="Waiting on identity check" value={orders.filter((o) => o.status === "awaiting_kyc").length} sub="Payment unlocks once verified" tone="gold" />
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented size="sm" value={f} onChange={setF} options={[{ value: "all", label: "All" }, { value: "open", label: "Open" }, { value: "paid", label: "Paid" }, { value: "refunded", label: "Refunded" }]} />
        <Search value={q} onChange={setQ} placeholder="Search orders" className="w-[240px]" />
      </div>
      <table className="w-full text-left text-[14px]">
        <thead className="text-[12px] text-ink-2"><tr className="hairline"><th className="py-2 font-medium">Order</th><th className="font-medium">Member</th><th className="font-medium">Status</th><th className="text-right font-medium">Total</th><th className="hidden text-right font-medium md:table-cell">Paid</th><th className="text-right font-medium">Date</th></tr></thead>
        <tbody className="divide-y divide-line">
          {list.map((o) => {
            const m = members.find((x) => x.id === o.memberId)!;
            return (
              <tr key={o.id} onClick={() => setId(o.id)} className="cursor-pointer transition hover:bg-tint-wash/50">
                <td className="py-3"><div className="flex items-center gap-3"><img src={o.image} alt="" className="size-9 rounded-[8px] object-cover" /><div><div className="font-medium">{o.title}</div><div className="text-[12px] text-ink-2">{o.ref}</div></div></div></td>
                <td><div className="flex items-center gap-2"><HexAvatar name={m.name} plan={m.plan} size={22} />{m.name}</div></td>
                <td><Status tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Status></td>
                <td className="tabular text-right font-medium">{eur(o.total)}</td>
                <td className="tabular hidden text-right text-ink-2 md:table-cell">{money(o.paid)}</td>
                <td className="text-right text-ink-2">{date(o.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <OrderDrawer order={orders.find((o) => o.id === id) ?? null} onClose={() => setId(null)} />
    </div>
  );
}

function OrderDrawer({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const s = useCms();
  const editable = canEdit(useRole(), "orders");
  const [refund, setRefund] = useState(false);
  const [deposit, setDeposit] = useState(false);
  const [amt, setAmt] = useState("");
  const [last, setLast] = useState<Order | null>(order);
  if (order && order !== last) setLast(order);
  const o = order ?? last;
  if (!o) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const m = s.members.find((x) => x.id === o.memberId)!;
  const update = (patch: Partial<Order>, msg: string) => s.upsert("orders", { ...o, ...patch }, msg);
  const setStatus = (status: OrderStatus, paid: number, msg: string) => {
    update({ status, paid }, msg);
    if (o.requestId && status === "paid") s.moveRequest(o.requestId, "paid");
  };

  return (
    <Drawer open={!!order} onClose={onClose} eyebrow={o.ref} title={o.title} width={520}
      footer={editable ? <>
        {o.status !== "refunded" && o.paid > 0 && <Button variant="danger" onClick={() => setRefund(true)}>Refund</Button>}
        <div className="flex-1" />
        {(o.status === "awaiting_payment" || o.status === "deposit_paid") && <>
          {o.status === "awaiting_payment" && <Button onClick={() => { setAmt(String(Math.round(o.total * 0.3))); setDeposit(true); }}>Record deposit</Button>}
          <Button variant="primary" onClick={() => setStatus("paid", o.total, `${o.ref} marked as paid`)}>Mark as paid</Button>
        </>}
      </> : undefined}>
      <img src={o.image} alt="" className="mb-6 aspect-[16/7] w-full rounded-[14px] object-cover" />
      <Link href={`/members/?id=${m.id}`} className="mb-6 flex items-center gap-3 hover:text-tint">
        <HexAvatar name={m.name} plan={m.plan} size={34} /><div><div className="text-[15px] font-semibold">{m.name}</div><div className="text-[13px] text-ink-2">{m.email}</div></div>
      </Link>
      <dl className="divide-y divide-line text-[14px]">
        {[["Status", <Status key="s" tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Status>], ["Total", eur(o.total)], ["Paid", money(o.paid)], ["Balance", money(Math.max(0, o.total - o.paid))], ["Paid with", o.method], ["Date", date(o.createdAt)]].map(([k, v]) => (
          <div key={String(k)} className="flex items-center justify-between py-2.5"><dt className="text-ink-2">{k}</dt><dd className="tabular font-medium">{v}</dd></div>
        ))}
      </dl>
      {o.status === "awaiting_kyc" && (
        <div className="mt-6 flex gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold" />
          <p className="text-[13px] text-ink-2">Over {eur(s.settings.kycLimit)}, so {m.name.split(" ")[0]} confirms their identity in the app before paying. <Link href="/verification/" className="font-medium text-tint">Identity checks</Link></p>
        </div>
      )}
      {o.requestId && <Link href={`/requests/?id=${o.requestId}`} className="mt-6 inline-block text-[14px] font-medium text-tint">Open the request</Link>}

      <Modal open={deposit} onClose={() => setDeposit(false)} title="Record a deposit" footer={<><Button onClick={() => setDeposit(false)}>Cancel</Button><Button variant="primary" onClick={() => { setStatus("deposit_paid", Number(amt) || 0, "Deposit recorded"); setDeposit(false); }}>Record</Button></>}>
        <Field label="Amount received (€)" hint={`30% is ${eur(o.total * 0.3)}`}><Input inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d]/g, ""))} /></Field>
      </Modal>
      <Confirm open={refund} onClose={() => setRefund(false)} onConfirm={() => update({ status: "refunded" }, `${o.ref} refunded`)} title={`Refund ${money(o.paid)}?`} text={`${m.name.split(" ")[0]} gets the money back on ${o.method}. This can't be undone.`} action="Refund" />
    </Drawer>
  );
}
