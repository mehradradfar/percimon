"use client";

import { img as imgPath } from "@/lib/asset";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Check, Columns3, List, MessageCircle, Plus } from "lucide-react";
import { useCms, useMe } from "@/lib/data/store";
import { useParam, useTick } from "@/lib/hooks";
import { Avatar, Button, Field, HexAvatar, Input, PageHeader, PlanBadge, Search, Segmented, Select, Status, Textarea, cx } from "@/components/ui";
import { Confirm, Drawer, Modal } from "@/components/ui/sheet";
import { ago, eur } from "@/lib/format";
import { REQUEST_STEPS, type Request, type RequestStatus } from "@/lib/data/types";
import { REQUEST_STATUS as STATUS } from "@/lib/status";


export default function Requests() {
  useTick();
  const me = useMe();
  const { requests, staff, members, moveRequest } = useCms();
  const [id, setId] = useParam("id");
  const [view, setView] = useState<"board" | "list">("board");
  const [who, setWho] = useState("everyone");
  const [q, setQ] = useState("");
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<RequestStatus | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => requests
    .filter((r) => who === "everyone" || (who === "unassigned" ? !r.assigneeId : r.assigneeId === who))
    .filter((r) => { const m = members.find((x) => x.id === r.memberId); return !q || `${r.title} ${r.ref} ${m?.name}`.toLowerCase().includes(q.toLowerCase()); })
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)), [requests, who, q, members]);

  const selected = requests.find((r) => r.id === id) ?? null;

  return (
    <div>
      <PageHeader title="Requests" subtitle={`${requests.filter((r) => r.status !== "delivered" && r.status !== "cancelled").length} open · drag a card to move it along`}
        actions={<Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>New request</Button>} />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Segmented size="sm" value={view} onChange={setView} options={[{ value: "board", label: <span className="flex items-center gap-1.5"><Columns3 className="size-3.5" />Board</span> }, { value: "list", label: <span className="flex items-center gap-1.5"><List className="size-3.5" />List</span> }]} />
        <Select label="Assigned to" value={who} onChange={setWho} className="w-[180px]"
          options={[{ value: "everyone", label: "Everyone" }, { value: me?.id ?? "", label: "Assigned to me" }, { value: "unassigned", label: "Unassigned" }, ...staff.filter((s) => s.role === "concierge" && s.id !== me?.id).map((s) => ({ value: s.id, label: s.name }))]} />
        <Search value={q} onChange={setQ} placeholder="Search requests" className="w-[240px]" />
      </div>

      {view === "board" ? (
        <div className="-mx-2 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {REQUEST_STEPS.map((st) => {
            const col = list.filter((r) => r.status === st);
            return (
              <div key={st}
                onDragOver={(e) => { e.preventDefault(); setOver(st); }} onDragLeave={() => setOver(null)}
                onDrop={() => { if (drag) moveRequest(drag, st); setDrag(null); setOver(null); }}
                className={cx("min-h-[300px] rounded-[16px] px-2 pb-2 transition-colors", over === st && "bg-tint-wash")}>
                <div className="flex items-center justify-between px-1 pt-1 pb-3">
                  <Status tone={STATUS[st].tone}>{STATUS[st].label}</Status>
                  <span className="tabular text-[12px] text-ink-3">{col.length}{col.some((r) => r.amount) ? ` · ${eur(col.reduce((s, r) => s + r.amount, 0))}` : ""}</span>
                </div>
                <div className="space-y-2">
                  <AnimatePresence initial={false}>
                    {col.map((r) => <Card key={r.id} r={r} dragging={drag === r.id} onDrag={setDrag} onOpen={() => setId(r.id)} />)}
                  </AnimatePresence>
                  {!col.length && <div className="rounded-[14px] px-3 py-8 text-center text-[12px] text-ink-3 shadow-[inset_0_0_0_1px_var(--color-line)]">Drop here</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <table className="w-full text-left text-[14px]">
          <thead className="text-[12px] text-ink-2"><tr className="hairline"><th className="py-2 font-medium">Request</th><th className="font-medium">Member</th><th className="font-medium">Status</th><th className="font-medium">Assigned</th><th className="text-right font-medium">Amount</th><th className="text-right font-medium">Updated</th></tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((r) => {
              const m = members.find((x) => x.id === r.memberId)!;
              const a = staff.find((x) => x.id === r.assigneeId);
              return (
                <tr key={r.id} onClick={() => setId(r.id)} className="cursor-pointer transition hover:bg-tint-wash/50">
                  <td className="py-3"><div className="flex items-center gap-3"><img src={r.image} alt="" className="size-9 rounded-[8px] object-cover" /><div><div className="font-medium">{r.title}</div><div className="text-[12px] text-ink-2">{r.ref} · {r.kind}</div></div></div></td>
                  <td><div className="flex items-center gap-2"><HexAvatar name={m.name} plan={m.plan} size={22} />{m.name}</div></td>
                  <td><Status tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Status></td>
                  <td>{a ? <span className="flex items-center gap-2"><Avatar name={a.name} image={a.avatar} size={20} />{a.name.split(" ")[0]}</span> : <span className="text-ink-3">—</span>}</td>
                  <td className="tabular text-right">{r.amount ? eur(r.amount) : "—"}</td>
                  <td className="text-right text-ink-2">{ago(r.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <RequestDrawer r={selected} onClose={() => setId(null)} />
      <NewRequest open={creating} onClose={() => setCreating(false)} onCreated={(rid) => { setCreating(false); setId(rid); }} />
    </div>
  );
}

function Card({ r, dragging, onDrag, onOpen }: { r: Request; dragging: boolean; onDrag: (id: string | null) => void; onOpen: () => void }) {
  const m = useCms((s) => s.members.find((x) => x.id === r.memberId))!;
  const a = useCms((s) => s.staff.find((x) => x.id === r.assigneeId));
  return (
    <motion.div layout layoutId={`req-${r.id}`} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: dragging ? 0.4 : 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 480, damping: 38 }}>
      <div draggable onDragStart={() => onDrag(r.id)} onDragEnd={() => onDrag(null)} onClick={onOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}
        className="group cursor-grab rounded-[14px] bg-white p-3 shadow-[inset_0_0_0_1px_var(--color-line)] transition hover:shadow-[inset_0_0_0_1px_var(--color-line-strong),var(--shadow-float)] active:cursor-grabbing">
        <div className="flex gap-3">
          <img src={r.image} alt="" className="size-11 shrink-0 rounded-[10px] object-cover" draggable={false} />
          <div className="min-w-0 flex-1">
            <div className="line-clamp-2 text-[14px] leading-snug font-medium group-hover:text-tint">{r.title}</div>
            <div className="mt-0.5 text-[12px] text-ink-3">{r.ref} · {ago(r.createdAt)}</div>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <HexAvatar name={m.name} plan={m.plan} size={20} />
          <span className="min-w-0 flex-1 truncate text-[12px] text-ink-2">{m.name}</span>
          {!!r.amount && <span className="tabular text-[12px] font-medium">{eur(r.amount)}</span>}
          {a ? <Avatar name={a.name} image={a.avatar} size={20} /> : <span className="text-[11px] font-medium text-orange">Unassigned</span>}
        </div>
      </div>
    </motion.div>
  );
}

function RequestDrawer({ r, onClose }: { r: Request | null; onClose: () => void }) {
  const s = useCms();
  const me = useMe();
  const [note, setNote] = useState("");
  const [cancel, setCancel] = useState(false);
  const last = useLast(r);
  const req = r ?? last;
  if (!req) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const m = s.members.find((x) => x.id === req.memberId)!;
  const step = REQUEST_STEPS.indexOf(req.status);
  const save = (patch: Partial<Request>) => s.upsert("requests", { ...req, ...patch, updatedAt: new Date().toISOString() });

  return (
    <Drawer open={!!r} onClose={onClose} eyebrow={`${req.ref} · ${req.kind}`} title={req.title} width={560}
      footer={<>
        {req.status !== "cancelled" && <Button variant="danger" onClick={() => setCancel(true)}>Cancel request</Button>}
        <div className="flex-1" />
        {req.conversationId && <Link href={`/inbox/?id=${req.conversationId}`}><Button icon={<MessageCircle className="size-4" />}>Open chat</Button></Link>}
        {step >= 0 && step < 3 && <Button variant="primary" onClick={() => s.moveRequest(req.id, REQUEST_STEPS[step + 1])}>Mark as {STATUS[REQUEST_STEPS[step + 1]].label.toLowerCase()}</Button>}
      </>}>
      <img src={req.image} alt="" className="mb-5 aspect-[16/7] w-full rounded-[14px] object-cover" />

      <Link href={`/members/?id=${m.id}`} className="mb-6 flex items-center gap-3 hover:text-tint">
        <HexAvatar name={m.name} plan={m.plan} size={36} />
        <div><div className="text-[15px] font-semibold">{m.name}</div><div className="flex items-center gap-2 text-[13px] text-ink-2"><PlanBadge plan={m.plan} />· {m.city}</div></div>
      </Link>

      {req.status === "cancelled" ? <div className="mb-6"><Status tone="gray">Cancelled</Status></div> : (
        <div className="mb-7">
          <div className="label mb-3">Progress</div>
          <div className="flex items-center">
            {REQUEST_STEPS.map((st, i) => (
              <div key={st} className="flex flex-1 items-center last:flex-none">
                <button onClick={() => s.moveRequest(req.id, st)} className="group flex flex-col items-center gap-1.5">
                  <motion.span animate={{ backgroundColor: i <= step ? "#89341C" : "#FFFFFF", scale: i === step ? 1.12 : 1 }}
                    className={cx("grid size-7 place-items-center rounded-full text-white", i > step && "shadow-[inset_0_0_0_1.5px_var(--color-line-strong)]")}>
                    {i < step ? <Check className="size-3.5" strokeWidth={3} /> : i === step ? <span className="size-2 rounded-full bg-white" /> : null}
                  </motion.span>
                  <span className={cx("text-[12px]", i === step ? "font-semibold text-tint" : "text-ink-2 group-hover:text-ink")}>{STATUS[st].label}</span>
                </button>
                {i < 3 && <div className="relative mx-1 mb-5 h-[2px] flex-1 rounded bg-line"><motion.div className="absolute inset-y-0 left-0 rounded bg-tint" animate={{ width: i < step ? "100%" : "0%" }} transition={{ duration: 0.4 }} /></div>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Assigned to">
          <Select value={req.assigneeId ?? ""} onChange={(v) => s.assign("requests", req.id, v || null)} options={[{ value: "", label: "Unassigned" }, ...s.staff.filter((x) => x.role !== "editor").map((x) => ({ value: x.id, label: x.name }))]} />
        </Field>
        <Field label="Quoted total (€)"><Input inputMode="decimal" defaultValue={req.amount || ""} onBlur={(e) => save({ amount: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} placeholder="Not quoted" /></Field>
        <Field label="When"><Input defaultValue={req.when} onBlur={(e) => save({ when: e.target.value })} /></Field>
        <Field label="Budget"><Input defaultValue={req.budget} onBlur={(e) => save({ budget: e.target.value })} /></Field>
        <Field label="From the member" className="col-span-2"><Textarea defaultValue={req.details} onBlur={(e) => save({ details: e.target.value })} placeholder="No details" /></Field>
      </div>
      {req.amount > s.settings.kycLimit && m.kyc !== "verified" && (
        <p className="mt-4 text-[13px] text-ink-2"><span className="font-medium text-gold">Identity check needed</span> before payment: over {eur(s.settings.kycLimit)}.</p>
      )}

      <div className="mt-8">
        <div className="label mb-3">Timeline</div>
        <ol className="relative ml-1.5 border-l border-line pl-5">
          {req.timeline.map((t, i) => {
            const by = s.staff.find((x) => x.id === t.by);
            return (
              <motion.li key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className="relative pb-4">
                <span className={cx("absolute top-[6px] -left-[24.5px] size-2 rounded-full ring-4 ring-white", i === req.timeline.length - 1 ? "bg-tint" : "bg-ink-3")} />
                <div className="text-[14px]">{t.text}</div>
                <div className="text-[12px] text-ink-3">{ago(t.at)}{by ? ` · ${by.name.split(" ")[0]}` : ""}</div>
              </motion.li>
            );
          })}
        </ol>
        <form className="mt-1 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; save({ timeline: [...req.timeline, { at: new Date().toISOString(), text: note.trim(), by: me?.id }] }); setNote(""); }}>
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an update for the team" />
          <Button disabled={!note.trim()}>Add</Button>
        </form>
      </div>
      <Confirm open={cancel} onClose={() => setCancel(false)} onConfirm={() => s.moveRequest(req.id, "cancelled")} title="Cancel this request?" text={`${m.name.split(" ")[0]} will see it as cancelled in the app.`} action="Cancel request" />
    </Drawer>
  );
}

/** Keep showing the last request while the drawer animates out. */
function useLast<T>(v: T | null) {
  const [last, setLast] = useState<T | null>(v);
  if (v && v !== last) setLast(v);
  return last;
}

function NewRequest({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const s = useCms();
  const me = useMe();
  const [memberId, setMember] = useState(s.members[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("Travel");
  const [details, setDetails] = useState("");
  const create = () => {
    const n = Math.max(...s.requests.map((r) => Number(r.ref.split("-")[1]) || 0)) + 1;
    const now = new Date().toISOString();
    const id = "req" + n;
    const img = { Product: "watch-steel", Travel: "villa", Dining: "chef", Transport: "car", Event: "yacht" }[kind] ?? "concierge";
    s.upsert("requests", { id, ref: `PR-${n}`, memberId, title, kind, status: "requested", image: imgPath(img), amount: 0, assigneeId: me?.role === "concierge" ? me.id : null,
      conversationId: null, when: "Flexible", budget: "Flexible", details, createdAt: now, updatedAt: now, timeline: [{ at: now, text: "Added by the team", by: me?.id }] }, `PR-${n} created`);
    setTitle(""); setDetails("");
    onCreated(id);
  };
  return (
    <Modal open={open} onClose={onClose} title="New request" width={460}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!title.trim()} onClick={create}>Create</Button></>}>
      <p className="mb-4 text-[13px] text-ink-2">For requests that come in by phone or email. The member sees it in the app.</p>
      <div className="space-y-4">
        <Field label="Member"><Select value={memberId} onChange={setMember} options={s.members.map((m) => ({ value: m.id, label: m.name }))} /></Field>
        <Field label="What they asked for"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Table for 2 at Le Cinq" /></Field>
        <Field label="Category"><Select value={kind} onChange={setKind} options={["Product", "Travel", "Dining", "Transport", "Event", "Art"]} /></Field>
        <Field label="Details"><Textarea value={details} onChange={(e) => setDetails(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}
