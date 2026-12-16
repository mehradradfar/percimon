"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Button, Card, Field, HexAvatar, Input, PageHeader, Props, Search, StatCard, Status, Tabs } from "@/components/ui";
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
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <StatCard label="Paid, last 30 days" value={money(month.reduce((s, o) => s + o.paid, 0))} />
        <StatCard label="Still to collect" value={money(orders.filter(open).reduce((s, o) => s + o.total - o.paid, 0))} sub={`${orders.filter(open).length} orders`} />
        <StatCard label="Waiting on identity check" value={orders.filter((o) => o.status === "awaiting_kyc").length} sub="Payment unlocks once verified" tone="gold" />
      </div>
      <div className="card overflow-hidden">
        <Tabs value={f} onChange={setF} tabs={[
          { value: "all", label: "All", count: orders.length },
          { value: "open", label: "Open", count: orders.filter(open).length },
          { value: "paid", label: "Paid", count: orders.filter((o) => o.status === "paid").length },
          { value: "refunded", label: "Refunded", count: orders.filter((o) => o.status === "refunded").length },
        ]} />
        <div className="px-4 py-3"><Search value={q} onChange={setQ} placeholder="Search orders" className="w-[300px]" /></div>
        <table className="w-full text-[14px]">
          <thead><tr><th className="th">Order</th><th className="th">Member</th><th className="th">Status</th><th className="th text-right">Total</th><th className="th hidden text-right md:table-cell">Paid</th><th className="th text-right">Date</th></tr></thead>
          <tbody className="divide-y divide-[var(--color-edge)]">
            {list.map((o) => {
              const m = members.find((x) => x.id === o.memberId)!;
              return (
                <tr key={o.id} onClick={() => setId(o.id)} className="row">
                  <td className="td"><div className="flex items-center gap-3"><img src={o.image} alt="" className="size-9 rounded-[8px] object-cover" /><div><div className="font-medium">{o.title}</div><div className="text-[12px] text-ink-2">{o.ref}</div></div></div></td>
                  <td className="td"><div className="flex items-center gap-2"><HexAvatar name={m.name} plan={m.plan} size={22} />{m.name}</div></td>
                  <td className="td"><Status tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Status></td>
                  <td className="td tabular text-right font-medium">{eur(o.total)}</td>
                  <td className="td tabular hidden text-right text-ink-2 md:table-cell">{money(o.paid)}</td>
                  <td className="td text-right text-ink-2">{date(o.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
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
      <Card flush>
        <img src={o.image} alt="" className="aspect-[16/6] w-full rounded-t-[14px] object-cover" />
        <div className="p-5">
          <Props rows={[["Status", <Status key="s" tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Status>], ["Total", eur(o.total)], ["Paid", money(o.paid)], ["Balance", money(Math.max(0, o.total - o.paid))], ["Paid with", o.method], ["Date", date(o.createdAt)]]} />
        </div>
      </Card>
      <Card title="Member" action={o.requestId ? <Link href={`/requests/?id=${o.requestId}`} className="text-[12px] font-medium text-tint">Open the request</Link> : undefined}>
        <Link href={`/members/?id=${m.id}`} className="flex items-center gap-3 hover:text-tint">
          <HexAvatar name={m.name} plan={m.plan} size={34} /><div><div className="text-[14px] font-semibold">{m.name}</div><div className="text-[13px] text-ink-2">{m.email}</div></div>
        </Link>
      </Card>
      {o.status === "awaiting_kyc" && (
        <div className="flex gap-3 rounded-[14px] bg-gold/10 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold" />
          <p className="text-[13px] text-[#6B5122]">Over {eur(s.settings.kycLimit)}, so {m.name.split(" ")[0]} confirms their identity in the app before paying. <Link href="/verification/" className="font-medium text-tint">Identity checks</Link></p>
        </div>
      )}

      <Modal open={deposit} onClose={() => setDeposit(false)} title="Record a deposit" footer={<><Button onClick={() => setDeposit(false)}>Cancel</Button><Button variant="primary" onClick={() => { setStatus("deposit_paid", Number(amt) || 0, "Deposit recorded"); setDeposit(false); }}>Record</Button></>}>
        <Field label="Amount received (€)" hint={`30% is ${eur(o.total * 0.3)}`}><Input inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d]/g, ""))} /></Field>
      </Modal>
      <Confirm open={refund} onClose={() => setRefund(false)} onConfirm={() => update({ status: "refunded" }, `${o.ref} refunded`)} title={`Refund ${money(o.paid)}?`} text={`${m.name.split(" ")[0]} gets the money back on ${o.method}. This can't be undone.`} action="Refund" />
    </Drawer>
  );
}
