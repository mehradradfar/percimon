"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, BookmarkPlus, Check, CheckCheck, MessageCircle, Package, Receipt, RotateCcw, StickyNote, Zap } from "lucide-react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { useCms, useMe } from "@/lib/data/store";
import { useParam, useTick } from "@/lib/hooks";
import { Avatar, Button, Card, Empty, Field, HexAvatar, IconButton, Input, PlanBadge, Props, Search, Select, Status, Tabs, Textarea, cx } from "@/components/ui";
import { Modal } from "@/components/ui/sheet";
import { ago, dayLabel, eur, mins as dur, time } from "@/lib/format";
import type { Conversation, Message } from "@/lib/data/types";
import { KYC_STATUS, REQUEST_STATUS } from "@/lib/status";
import { REQUEST_STEPS } from "@/lib/data/types";

type Queue = "reply" | "mine" | "unassigned" | "done";

/** Shared inbox: queues that match the state of the work, the conversation, and the member beside it. */
export default function Inbox() {
  useTick(20_000);
  const me = useMe();
  const { conversations, members, plans } = useCms();
  const [id, setId] = useParam("id");
  const [queue, setQueue] = useState<Queue>("reply");
  const [q, setQ] = useState("");

  const inQueue = (c: Conversation, k: Queue) =>
    k === "done" ? c.status === "closed"
      : c.status === "open" && (k === "reply" ? c.messages.at(-1)?.from === "member" : k === "mine" ? c.assigneeId === me?.id : !c.assigneeId);
  const counts = { reply: 0, mine: 0, unassigned: 0, done: 0 } as Record<Queue, number>;
  conversations.forEach((c) => (Object.keys(counts) as Queue[]).forEach((k) => inQueue(c, k) && counts[k]++));

  const list = useMemo(() => conversations
    .filter((c) => inQueue(c, queue))
    .filter((c) => { const m = members.find((x) => x.id === c.memberId); return !q || `${c.title} ${m?.name}`.toLowerCase().includes(q.toLowerCase()); })
    .sort((a, b) => queue === "reply"
      ? +new Date(a.messages.at(-1)?.at ?? 0) - +new Date(b.messages.at(-1)?.at ?? 0) // longest wait first
      : +new Date(b.messages.at(-1)?.at ?? 0) - +new Date(a.messages.at(-1)?.at ?? 0)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [conversations, queue, q, me, members]);

  const current = conversations.find((c) => c.id === id) ?? null;
  useEffect(() => { if (!id && list[0]) setId(list[0].id); }, [id, list, setId]);

  return (
    <div className="flex h-dvh">
      <div className="flex w-[340px] shrink-0 flex-col bg-surface shadow-[1px_0_0_var(--color-edge)]">
        <div className="px-5 pt-7 pb-3">
          <h1 className="text-[22px] font-semibold">Inbox</h1>
          <Search value={q} onChange={setQ} placeholder="Search conversations" className="mt-3" />
        </div>
        <Tabs dense value={queue} onChange={setQueue} tabs={[
          { value: "reply", label: "Needs reply", count: counts.reply },
          { value: "mine", label: "Mine", count: counts.mine },
          { value: "unassigned", label: "Unassigned", count: counts.unassigned },
          { value: "done", label: "Done" },
        ]} />
        <ul className="scroll-thin min-h-0 flex-1 overflow-y-auto p-2">
          <AnimatePresence initial={false}>
            {list.map((c) => <ConvRow key={c.id} c={c} on={c.id === id} onClick={() => setId(c.id)} sla={plans.find((p) => p.id === members.find((m) => m.id === c.memberId)?.plan)?.replyMinutes ?? 30} />)}
          </AnimatePresence>
          {!list.length && <Empty icon={<CheckCheck className="size-6" />} title={queue === "reply" ? "All caught up" : "Nothing here"} text={queue === "reply" ? "Every member has a reply." : "No conversations in this queue."} />}
        </ul>
      </div>
      {current ? <Thread key={current.id} c={current} /> : <div className="grid flex-1 place-items-center"><Empty icon={<MessageCircle className="size-6" />} title="Pick a conversation" /></div>}
    </div>
  );
}

function ConvRow({ c, on, onClick, sla }: { c: Conversation; on: boolean; onClick: () => void; sla: number }) {
  const m = useCms((s) => s.members.find((x) => x.id === c.memberId))!;
  const typing = useCms((s) => s.typing === c.id);
  const a = useCms((s) => s.staff.find((x) => x.id === c.assigneeId));
  const last = c.messages.at(-1);
  const waiting = c.status === "open" && last?.from === "member";
  const mins = waiting && last ? (Date.now() - +new Date(last.at)) / 60000 : 0;
  return (
    <motion.li layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 40 }}>
      <button onClick={onClick} className={cx("relative flex w-full gap-3 rounded-[12px] px-3 py-3 text-left transition", on ? "bg-tint-wash shadow-[inset_0_0_0_1px_rgb(137_52_28/.18)]" : "hover:bg-subtle")}>
        <HexAvatar name={m.name} plan={m.plan} size={36} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className={cx("flex-1 truncate text-[14px]", c.unread ? "font-semibold" : "font-medium")}>{m.name}</span>
            <span className={cx("text-[12px]", c.unread ? "font-semibold text-tint" : "text-ink-3")}>{last ? ago(last.at) : ""}</span>
          </span>
          <span className="block truncate text-[12px] text-ink-2">{c.title}</span>
          <span className={cx("mt-0.5 line-clamp-1 text-[13px]", c.unread ? "text-ink" : "text-ink-2")}>
            {typing ? <span className="text-tint">typing…</span> : last?.kind === "quote" ? `Quote · ${eur(last.quote!.amount)}` : last?.kind === "item" ? "Shared an item" : last?.kind === "note" ? `Note: ${last.text}` : (last?.from === "staff" ? "You: " : "") + (last?.text ?? "")}
          </span>
          <span className="mt-1.5 flex items-center gap-1.5">
            {waiting && <Status tone={mins > sla ? "red" : "orange"} pulse={mins > sla}>{dur(mins)} waiting</Status>}
            {a ? <span className="ml-auto"><Avatar name={a.name} image={a.avatar} size={18} /></span> : c.status === "open" && <span className="ml-auto text-[11px] font-medium text-orange">Unassigned</span>}
          </span>
        </span>
        {!!c.unread && <span className="absolute top-4 left-1 size-2 rounded-full bg-tint" aria-label="Unread" />}
      </button>
    </motion.li>
  );
}

function Thread({ c }: { c: Conversation }) {
  const s = useCms();
  const me = useMe();
  const member = s.members.find((x) => x.id === c.memberId)!;
  const typing = s.typing === c.id;
  const scroller = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [text, setText] = useState("");
  const [quote, setQuote] = useState(false);
  const [share, setShare] = useState(false);

  useEffect(() => { if (c.unread) { const t = setTimeout(() => s.markRead(c.id), 700); return () => clearTimeout(t); } }, [c.unread, c.id, s]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }); }, [c.messages.length, typing]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    s.sendMessage(c.id, { from: "staff", staffId: me?.id, kind: mode === "note" ? "note" : "text", text: t });
    if (mode === "reply" && !c.assigneeId && me) s.assign("conversations", c.id, me.id);
    setText("");
  };
  const setStatus = (status: Conversation["status"]) => { s.upsert("conversations", { ...c, status }); s.toast(status === "closed" ? "Marked as done" : "Reopened"); };

  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 bg-surface px-6 py-3.5 shadow-[0_1px_0_var(--color-edge)]">
          {c.image ? <img src={c.image} alt="" className="size-10 rounded-[10px] object-cover" /> : <HexAvatar name={member.name} plan={member.plan} size={36} />}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold">{c.title}</div>
            <div className="flex items-center gap-2 text-[13px] text-ink-2">{member.name} <PlanBadge plan={member.plan} /></div>
          </div>
          {me && c.assigneeId !== me.id && <Button size="sm" onClick={() => s.assign("conversations", c.id, me.id)}>Assign to me</Button>}
          {c.status === "open"
            ? <Button size="sm" variant="primary" icon={<Check className="size-3.5" />} onClick={() => setStatus("closed")}>Done</Button>
            : <Button size="sm" icon={<RotateCcw className="size-3.5" />} onClick={() => setStatus("open")}>Reopen</Button>}
        </header>

        <div ref={scroller} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-[680px] space-y-1.5">
            {c.messages.map((m, i) => {
              const prev = c.messages[i - 1];
              const newDay = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString();
              return (
                <Fragment key={m.id}>
                  {newDay && <div className="py-3 text-center"><span className="rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-ink-2 shadow-[var(--shadow-card)]">{dayLabel(m.at)} · {time(m.at)}</span></div>}
                  <Bubble m={m} grouped={!!prev && prev.from === m.from && !newDay} />
                </Fragment>
              );
            })}
            <AnimatePresence>
              {typing && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex w-fit gap-1 rounded-[18px] bg-surface px-4 py-3 shadow-[var(--shadow-card)]">
                  {[0, 1, 2].map((d) => <motion.span key={d} className="size-1.5 rounded-full bg-ink-3" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: d * 0.15 }} />)}
                </motion.div>
              )}
            </AnimatePresence>
            {c.status === "closed" && <div className="py-4 text-center text-[12px] text-ink-2">Marked as done. A new message from {member.name.split(" ")[0]} reopens it.</div>}
          </div>
        </div>

        <div className="px-6 pb-5">
          <div className={cx("mx-auto max-w-[680px] rounded-[16px] bg-surface transition-shadow", mode === "note" ? "shadow-[0_0_0_1.5px_var(--color-gold),var(--shadow-card)]" : "shadow-[var(--shadow-card)] focus-within:shadow-[0_0_0_1.5px_var(--color-tint),var(--shadow-card)]")}>
            <div className="flex items-center gap-4 px-4 pt-2.5">
              {(["reply", "note"] as const).map((k) => (
                <button key={k} onClick={() => setMode(k)} className={cx("text-[13px] font-medium", mode === k ? (k === "note" ? "text-gold" : "text-tint") : "text-ink-2 hover:text-ink")}>{k === "reply" ? "Reply" : "Internal note"}</button>
              ))}
            </div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={mode === "note" ? "Only the team sees notes" : `Message ${member.name.split(" ")[0]}`}
              className="block max-h-40 min-h-[52px] w-full resize-none bg-transparent px-4 py-2 text-[14px] outline-none [field-sizing:content] placeholder:text-ink-3" />
            <div className="flex items-center gap-1 px-2.5 pb-2.5">
              <SavedReplies onPick={(t) => setText((x) => (x ? x + " " : "") + t)} current={text} />
              <IconButton label="Share a product or service" onClick={() => setShare(true)}><Package className="size-4" /></IconButton>
              <IconButton label="Send a quote" onClick={() => setQuote(true)}><Receipt className="size-4" /></IconButton>
              <span className="flex-1 text-right text-[11px] text-ink-3">Enter to send · Shift + Enter for a new line</span>
              <button onClick={send} disabled={!text.trim()} aria-label="Send"
                className={cx("ml-2 grid size-8 shrink-0 place-items-center rounded-full text-white transition active:scale-90 disabled:opacity-30", mode === "note" ? "bg-gold" : "bg-tint")}>
                <ArrowUp className="size-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <Context c={c} />
      <QuoteModal open={quote} onClose={() => setQuote(false)} c={c} />
      <ShareModal open={share} onClose={() => setShare(false)} c={c} />
    </div>
  );
}

function Bubble({ m, grouped }: { m: Message; grouped: boolean }) {
  const staff = useCms((s) => s.staff.find((x) => x.id === m.staffId));
  const item = useCms((s) => (m.itemId ? s.products.find((p) => p.id === m.itemId) ?? s.services.find((p) => p.id === m.itemId) : undefined));
  const mine = m.from === "staff";
  const enter = { initial: { opacity: 0, y: 8, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: "spring" as const, stiffness: 520, damping: 36 } };

  if (m.kind === "note") return (
    <motion.div {...enter} className="mx-auto my-2 max-w-[480px] rounded-[14px] bg-[#FBF5E9] px-4 py-2.5 text-[13px] shadow-[inset_0_0_0_1px_rgb(154_118_55/.3)]">
      <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-gold"><StickyNote className="size-3" />Internal note{staff && ` · ${staff.name.split(" ")[0]}`}</div>
      {m.text}
    </motion.div>
  );

  const body = m.kind === "quote" && m.quote ? (
    <div className="w-[280px] overflow-hidden rounded-[18px] bg-surface text-ink shadow-[var(--shadow-card)]">
      <div className="px-4 pt-3.5 pb-3">
        <div className="text-[11px] font-semibold text-gold">Quote</div>
        <div className="mt-1 text-[14px] font-medium">{m.quote.title}</div>
        <div className="tabular mt-2 text-[24px] font-semibold tracking-[-0.02em]">{eur(m.quote.amount)}</div>
        <div className="text-[12px] text-ink-2">Valid until {m.quote.validUntil}</div>
      </div>
      <div className="bg-subtle px-4 py-2.5 text-[12px] text-ink-2 shadow-[inset_0_1px_0_var(--color-edge)]">The member sees “Review and pay”</div>
    </div>
  ) : m.kind === "item" && item ? (
    <div className="w-[260px] overflow-hidden rounded-[18px] bg-surface text-ink shadow-[var(--shadow-card)]">
      <img src={"images" in item ? item.images[0] : item.image} alt="" className="aspect-[4/3] w-full object-cover" />
      <div className="px-4 py-3">
        <div className="text-[11px] font-semibold text-gold">{"brand" in item ? item.brand : item.category}</div>
        <div className="mt-0.5 text-[14px] font-medium">{item.name}</div>
        <div className="text-[13px] text-ink-2">{"brand" in item ? eur(item.price) : item.priceLabel}</div>
      </div>
    </div>
  ) : (
    <div className={cx("max-w-[460px] px-4 py-2.5 text-[14px] leading-[1.45] whitespace-pre-wrap", mine ? "bg-tint text-white" : "bg-surface shadow-[var(--shadow-card)]",
      "rounded-[20px]", grouped && (mine ? "rounded-tr-[8px]" : "rounded-tl-[8px]"))}>
      {m.text}
    </div>
  );

  return (
    <motion.div {...enter} className={cx("flex flex-col", mine ? "items-end" : "items-start", !grouped && "pt-2")}>
      {body}
      {!grouped && mine && staff && <span className="mt-1 mr-1 flex items-center gap-1 text-[11px] text-ink-3"><CheckCheck className="size-3" />{staff.name.split(" ")[0]} · {time(m.at)}</span>}
    </motion.div>
  );
}

function SavedReplies({ onPick, current }: { onPick: (t: string) => void; current: string }) {
  const replies = useCms((s) => s.replies);
  const upsert = useCms((s) => s.upsert);
  return (
    <Menu.Root>
      <Menu.Trigger asChild><IconButton label="Saved replies"><Zap className="size-4" /></IconButton></Menu.Trigger>
      <Menu.Portal>
        <Menu.Content side="top" align="start" sideOffset={6} className="z-50 w-[320px] rounded-[14px] bg-white p-1.5 shadow-[var(--shadow-pop)]">
          <div className="px-2.5 pt-1.5 pb-1 text-[12px] font-medium text-ink-2">Saved replies</div>
          {replies.map((r) => (
            <Menu.Item key={r.id} onSelect={() => onPick(r.text)} className="cursor-pointer rounded-[9px] px-2.5 py-2 outline-none data-[highlighted]:bg-tint-wash">
              <div className="text-[13px] font-medium">{r.title}</div>
              <div className="line-clamp-1 text-[12px] text-ink-2">{r.text}</div>
            </Menu.Item>
          ))}
          {current.trim() && (
            <>
              <Menu.Separator className="my-1 h-px bg-line" />
              <Menu.Item onSelect={() => upsert("replies", { id: "r" + Date.now(), title: current.trim().split(" ").slice(0, 3).join(" "), text: current.trim() }, "Saved as a reply")}
                className="flex cursor-pointer items-center gap-2 rounded-[9px] px-2.5 py-2 text-[13px] font-medium text-tint outline-none data-[highlighted]:bg-tint-wash">
                <BookmarkPlus className="size-4" />Save what I typed
              </Menu.Item>
            </>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function QuoteModal({ open, onClose, c }: { open: boolean; onClose: () => void; c: Conversation }) {
  const s = useCms();
  const me = useMe();
  const r = s.requests.find((x) => x.id === c.requestId);
  const [title, setTitle] = useState(r?.title ?? c.title);
  const [amount, setAmount] = useState(String(r?.amount || ""));
  const [valid, setValid] = useState(() => new Date(Date.now() + 7 * 86400000).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
  const n = Number(amount.replace(/[^\d.]/g, ""));
  const member = s.members.find((m) => m.id === c.memberId);
  return (
    <Modal open={open} onClose={onClose} title="Send a quote"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!n || !title}
        onClick={() => { s.sendMessage(c.id, { from: "staff", staffId: me?.id, kind: "quote", text: "", quote: { title, amount: n, validUntil: valid } }); onClose(); }}>Send quote</Button></>}>
      <div className="space-y-4">
        <Field label="What it covers"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Total (€)"><Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" /></Field>
          <Field label="Valid until"><Input value={valid} onChange={(e) => setValid(e.target.value)} /></Field>
        </div>
        {n > s.settings.kycLimit && member?.kyc !== "verified" && (
          <p className="text-[13px] text-ink-2"><span className="font-medium text-gold">Identity check needed.</span> Over {eur(s.settings.kycLimit)}, {member?.name.split(" ")[0]} verifies in the app before paying.</p>
        )}
      </div>
    </Modal>
  );
}

function ShareModal({ open, onClose, c }: { open: boolean; onClose: () => void; c: Conversation }) {
  const { products, services, sendMessage } = useCms();
  const me = useMe();
  const [q, setQ] = useState("");
  const items = [...products.map((p) => ({ id: p.id, name: p.name, sub: p.brand, img: p.images[0] })), ...services.map((x) => ({ id: x.id, name: x.name, sub: x.location, img: x.image }))]
    .filter((x) => !q || `${x.name} ${x.sub}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Modal open={open} onClose={onClose} title="Share a product or service" width={480}>
      <Search value={q} onChange={setQ} placeholder="Search the catalog" />
      <ul className="scroll-thin mt-3 max-h-[360px] divide-y divide-line overflow-y-auto">
        {items.map((x) => (
          <li key={x.id}>
            <button onClick={() => { sendMessage(c.id, { from: "staff", staffId: me?.id, kind: "item", text: "", itemId: x.id }); onClose(); }} className="flex w-full items-center gap-3 py-2.5 text-left hover:text-tint">
              <img src={x.img} alt="" className="size-10 rounded-[8px] object-cover" />
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{x.name}</span><span className="block truncate text-[12px] text-ink-2">{x.sub}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

/** Everything about the member and the request, beside the conversation. */
function Context({ c }: { c: Conversation }) {
  const s = useCms();
  const m = s.members.find((x) => x.id === c.memberId)!;
  const r = s.requests.find((x) => x.id === c.requestId);
  const concierge = s.staff.find((x) => x.id === m.conciergeId);
  const others = s.requests.filter((x) => x.memberId === m.id && x.id !== r?.id && x.status !== "delivered" && x.status !== "cancelled");
  const [notes, setNotes] = useState(m.notes);
  useEffect(() => setNotes(m.notes), [m.notes]);
  const step = r ? REQUEST_STEPS.indexOf(r.status) : -1;
  return (
    <aside className="scroll-thin hidden w-[320px] shrink-0 space-y-3 overflow-y-auto p-4 shadow-[-1px_0_0_var(--color-edge)] xl:block">
      <Card>
        <div className="flex items-center gap-3">
          <HexAvatar name={m.name} plan={m.plan} size={44} />
          <div className="min-w-0">
            <Link href={`/members/?id=${m.id}`} className="block truncate text-[15px] font-semibold hover:text-tint">{m.name}</Link>
            <div className="flex items-center gap-1.5 text-[13px] text-ink-2"><PlanBadge plan={m.plan} />· {m.city}</div>
          </div>
        </div>
        <div className="mt-4">
          <Field label="Conversation assigned to" className="mb-4">
            <Select value={c.assigneeId ?? ""} onChange={(v) => s.assign("conversations", c.id, v || null)}
              options={[{ value: "", label: "Unassigned" }, ...s.staff.filter((x) => x.role !== "editor").map((x) => ({ value: x.id, label: x.name }))]} />
          </Field>
          <Props rows={[
            ["Identity", <Status key="k" tone={KYC_STATUS[m.kyc].tone}>{KYC_STATUS[m.kyc].label}</Status>],
            ["Concierge", concierge ? <span key="c" className="inline-flex items-center gap-1.5"><Avatar name={concierge.name} image={concierge.avatar} size={18} />{concierge.name.split(" ")[0]}</span> : "—"],
            ["Phone", m.phone],
          ]} />
        </div>
      </Card>

      {r && (
        <Card title={r.title} description={`${r.ref} · ${r.kind}`} action={<Link href={`/requests/?id=${r.id}`} className="text-[12px] font-medium text-tint">Open</Link>}>
          <div className="flex items-center justify-between">
            <Status tone={REQUEST_STATUS[r.status].tone}>{REQUEST_STATUS[r.status].label}</Status>
            <span className="tabular text-[14px] font-semibold">{r.amount ? eur(r.amount) : "Not quoted"}</span>
          </div>
          {step >= 0 && step < 3 && (
            <Button size="sm" className="mt-3 w-full" onClick={() => s.moveRequest(r.id, REQUEST_STEPS[step + 1])}>Mark as {REQUEST_STATUS[REQUEST_STEPS[step + 1]].label.toLowerCase()}</Button>
          )}
        </Card>
      )}

      {!!m.preferences.length && (
        <Card title="Preferences"><Props rows={m.preferences.map((p) => [p.label, p.value])} /></Card>
      )}

      {!!others.length && (
        <Card title="Other open requests" flush>
          <ul className="divide-y divide-[var(--color-edge)] pb-1">
            {others.map((x) => (
              <li key={x.id}><Link href={`/requests/?id=${x.id}`} className="flex items-center gap-2.5 px-5 py-2 hover:bg-subtle">
                <img src={x.image} alt="" className="size-8 rounded-[8px] object-cover" />
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{x.title}</span><span className="text-[12px] text-ink-2">{x.ref}</span></span>
                <Status tone={REQUEST_STATUS[x.status].tone}>{REQUEST_STATUS[x.status].label}</Status>
              </Link></li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="Team notes" description="Only the team sees these.">
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== m.notes && s.upsert("members", { ...m, notes }, "Notes saved")} placeholder="Add a note" className="text-[13px]" />
      </Card>
    </aside>
  );
}
