"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, BookmarkPlus, CheckCheck, MessageCircle, Package, Receipt, StickyNote, Zap } from "lucide-react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { useCms, useMe } from "@/lib/data/store";
import { useParam, useTick } from "@/lib/hooks";
import { Avatar, Button, Empty, Field, HexAvatar, IconButton, Input, PlanBadge, Search, Segmented, Select, Status, Textarea, cx } from "@/components/ui";
import { Modal } from "@/components/ui/sheet";
import { ago, dayLabel, eur, time } from "@/lib/format";
import type { Conversation, Message } from "@/lib/data/types";
import { KYC_STATUS } from "@/lib/status";

type Filter = "mine" | "unassigned" | "all";

export default function Inbox() {
  useTick(20_000);
  const me = useMe();
  const { conversations, members, plans } = useCms();
  const [id, setId] = useParam("id");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const list = useMemo(() => conversations
    .filter((c) => filter === "all" || (filter === "mine" ? c.assigneeId === me?.id : !c.assigneeId))
    .filter((c) => { const m = members.find((x) => x.id === c.memberId); return !q || `${c.title} ${m?.name}`.toLowerCase().includes(q.toLowerCase()); })
    .sort((a, b) => +new Date(b.messages.at(-1)?.at ?? 0) - +new Date(a.messages.at(-1)?.at ?? 0)), [conversations, filter, q, me, members]);

  const current = conversations.find((c) => c.id === id) ?? null;
  useEffect(() => { if (!id && list[0]) setId(list[0].id); }, [id, list, setId]);

  return (
    <div className="flex h-dvh">
      <div className="flex w-[340px] shrink-0 flex-col shadow-[inset_-0.5px_0_0_var(--color-line)]">
        <div className="px-5 pt-8 pb-3">
          <h1 className="text-[26px] font-semibold">Inbox</h1>
          <div className="mt-4 flex items-center justify-between gap-2">
            <Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "mine", label: "Mine" }, { value: "unassigned", label: "Unassigned" }]} />
          </div>
          <Search value={q} onChange={setQ} placeholder="Search conversations" className="mt-3" />
        </div>
        <ul className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-6">
          <AnimatePresence initial={false}>
            {list.map((c) => <ConvRow key={c.id} c={c} on={c.id === id} onClick={() => setId(c.id)} sla={plans.find((p) => p.id === members.find((m) => m.id === c.memberId)?.plan)?.replyMinutes ?? 30} />)}
          </AnimatePresence>
          {!list.length && <Empty title="No conversations" text="Nothing matches this filter." />}
        </ul>
      </div>
      {current ? <Thread key={current.id} c={current} /> : <div className="grid flex-1 place-items-center"><Empty icon={<MessageCircle className="size-6" />} title="Pick a conversation" /></div>}
    </div>
  );
}

function ConvRow({ c, on, onClick, sla }: { c: Conversation; on: boolean; onClick: () => void; sla: number }) {
  const m = useCms((s) => s.members.find((x) => x.id === c.memberId))!;
  const typing = useCms((s) => s.typing === c.id);
  const last = c.messages.at(-1);
  const lastMember = [...c.messages].reverse().find((x) => x.from === "member");
  const waitingMin = c.unread && lastMember ? (Date.now() - +new Date(lastMember.at)) / 60000 : 0;
  return (
    <motion.li layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 40 }}>
      <button onClick={onClick} className={cx("relative flex w-full gap-3 rounded-[12px] px-3 py-3 text-left transition", on ? "bg-tint-wash" : "hover:bg-tint-wash/60")}>
        <HexAvatar name={m.name} plan={m.plan} size={36} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className={cx("flex-1 truncate text-[14px]", c.unread ? "font-semibold" : "font-medium")}>{m.name}</span>
            <span className={cx("text-[12px]", c.unread ? "font-semibold text-tint" : "text-ink-3")}>{last ? ago(last.at) : ""}</span>
          </span>
          <span className="block truncate text-[13px] text-ink-2">{c.title}</span>
          <span className={cx("mt-0.5 line-clamp-1 text-[13px]", c.unread ? "text-ink" : "text-ink-3")}>
            {typing ? <span className="text-tint">typing…</span> : last?.kind === "quote" ? `Quote · ${eur(last.quote!.amount)}` : last?.kind === "item" ? "Shared an item" : last?.kind === "note" ? `Note: ${last.text}` : (last?.from === "staff" ? "You: " : "") + (last?.text ?? "")}
          </span>
          {waitingMin > sla && <span className="mt-1 block"><Status tone="red" pulse>{Math.round(waitingMin)}m waiting · promise is {sla}m</Status></span>}
        </span>
        {!!c.unread && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-tint" aria-label="Unread" />}
      </button>
    </motion.li>
  );
}

function Thread({ c }: { c: Conversation }) {
  const s = useCms();
  const me = useMe();
  const member = s.members.find((x) => x.id === c.memberId)!;
  const request = s.requests.find((r) => r.id === c.requestId);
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
    setText("");
  };

  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 px-6 py-4 shadow-[inset_0_-0.5px_0_var(--color-line)]">
          {c.image ? <img src={c.image} alt="" className="size-10 rounded-[10px] object-cover" /> : <HexAvatar name={member.name} plan={member.plan} size={36} />}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold">{c.title}</div>
            <div className="flex items-center gap-2 text-[13px] text-ink-2">
              {member.name} <PlanBadge plan={member.plan} />
              {request && <Link href={`/requests/?id=${request.id}`} className="font-medium text-tint">{request.ref}</Link>}
            </div>
          </div>
          <Select label="Assigned to" value={c.assigneeId ?? ""} onChange={(v) => s.assign("conversations", c.id, v || null)} className="w-[170px]"
            options={[{ value: "", label: "Unassigned" }, ...s.staff.filter((x) => x.role !== "editor").map((x) => ({ value: x.id, label: x.name }))]} />
        </header>

        <div ref={scroller} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-[680px] space-y-1.5">
            {c.messages.map((m, i) => {
              const prev = c.messages[i - 1];
              const newDay = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString();
              return (
                <Fragment key={m.id}>
                  {newDay && <div className="py-3 text-center text-[11px] font-semibold tracking-[0.04em] text-ink-3 uppercase">{dayLabel(m.at)} · {time(m.at)}</div>}
                  <Bubble m={m} grouped={!!prev && prev.from === m.from && !newDay} />
                </Fragment>
              );
            })}
            <AnimatePresence>
              {typing && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex w-fit gap-1 rounded-[18px] px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
                  {[0, 1, 2].map((d) => <motion.span key={d} className="size-1.5 rounded-full bg-ink-3" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: d * 0.15 }} />)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="px-6 pb-5">
          <div className="mx-auto max-w-[680px]">
            <div className="mb-2 flex items-center gap-1">
              <Segmented size="sm" value={mode} onChange={setMode} options={[{ value: "reply", label: "Reply" }, { value: "note", label: "Internal note" }]} />
              <div className="flex-1" />
              <SavedReplies onPick={(t) => setText((x) => (x ? x + " " : "") + t)} current={text} />
              <IconButton label="Share a product or service" onClick={() => setShare(true)}><Package className="size-4" /></IconButton>
              <IconButton label="Send a quote" onClick={() => setQuote(true)}><Receipt className="size-4" /></IconButton>
            </div>
            <div className={cx("flex items-end gap-2 rounded-[20px] p-1.5 pl-4 transition", mode === "note" ? "shadow-[inset_0_0_0_1.5px_var(--color-gold)]" : "shadow-[inset_0_0_0_1px_var(--color-line-strong)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-tint)]")}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder={mode === "note" ? "Only the team sees notes" : `Message ${member.name.split(" ")[0]}`}
                className="max-h-40 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-[14px] outline-none [field-sizing:content] placeholder:text-ink-3" />
              <button onClick={send} disabled={!text.trim()} aria-label="Send"
                className={cx("grid size-[34px] shrink-0 place-items-center rounded-full text-white transition active:scale-90 disabled:opacity-30", mode === "note" ? "bg-gold" : "bg-tint")}>
                <ArrowUp className="size-4" strokeWidth={2.5} />
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-ink-3">Enter to send · Shift + Enter for a new line</p>
          </div>
        </div>
      </div>
      <MemberPane memberId={member.id} />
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
    <motion.div {...enter} className="mx-auto my-2 max-w-[480px] rounded-[14px] px-4 py-2.5 text-[13px] shadow-[inset_0_0_0_1px_rgb(154_118_55/.45)]">
      <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.04em] text-gold uppercase"><StickyNote className="size-3" />Internal note{staff && ` · ${staff.name.split(" ")[0]}`}</div>
      {m.text}
    </motion.div>
  );

  const body = m.kind === "quote" && m.quote ? (
    <div className="w-[280px] overflow-hidden rounded-[18px] bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
      <div className="px-4 pt-3.5 pb-3">
        <div className="eyebrow">Quote</div>
        <div className="mt-1 text-[14px] font-medium">{m.quote.title}</div>
        <div className="tabular mt-2 text-[24px] font-semibold tracking-[-0.02em]">{eur(m.quote.amount)}</div>
        <div className="text-[12px] text-ink-2">Valid until {m.quote.validUntil}</div>
      </div>
      <div className="px-4 py-2.5 text-[13px] font-medium text-tint shadow-[inset_0_0.5px_0_var(--color-line)]">Member sees “Review and pay”</div>
    </div>
  ) : m.kind === "item" && item ? (
    <div className="w-[260px] overflow-hidden rounded-[18px] bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
      <img src={"images" in item ? item.images[0] : item.image} alt="" className="aspect-[4/3] w-full object-cover" />
      <div className="px-4 py-3">
        <div className="eyebrow">{"brand" in item ? item.brand : item.category}</div>
        <div className="mt-0.5 text-[14px] font-medium">{item.name}</div>
        <div className="text-[13px] text-ink-2">{"brand" in item ? eur(item.price) : item.priceLabel}</div>
      </div>
    </div>
  ) : (
    <div className={cx("max-w-[460px] px-4 py-2.5 text-[14px] leading-[1.45] whitespace-pre-wrap", mine ? "bg-tint text-white" : "shadow-[inset_0_0_0_1px_var(--color-line-strong)]",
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
        <Menu.Content side="top" align="end" sideOffset={6} className="z-50 w-[320px] rounded-[14px] bg-white p-1.5 shadow-[var(--shadow-pop)]">
          <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-ink-3 uppercase">Saved replies</div>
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
  const overLimit = n > s.settings.kycLimit;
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
        {overLimit && member?.kyc !== "verified" && (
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

function MemberPane({ memberId }: { memberId: string }) {
  const s = useCms();
  const m = s.members.find((x) => x.id === memberId)!;
  const concierge = s.staff.find((x) => x.id === m.conciergeId);
  const open = s.requests.filter((r) => r.memberId === memberId && r.status !== "delivered" && r.status !== "cancelled");
  const [notes, setNotes] = useState(m.notes);
  useEffect(() => setNotes(m.notes), [m.notes]);
  return (
    <aside className="scroll-thin hidden w-[300px] shrink-0 overflow-y-auto px-6 py-8 shadow-[inset_0.5px_0_0_var(--color-line)] xl:block">
      <div className="flex flex-col items-center text-center">
        <HexAvatar name={m.name} plan={m.plan} size={64} />
        <Link href={`/members/?id=${m.id}`} className="mt-3 text-[17px] font-semibold hover:text-tint">{m.name}</Link>
        <div className="mt-1 flex items-center gap-2 text-[13px] text-ink-2"><PlanBadge plan={m.plan} /> · {m.city}</div>
      </div>
      <dl className="mt-6 space-y-2.5 text-[13px]">
        <Info k="Member no.">{m.memberNo}</Info>
        <Info k="Identity"><Status tone={KYC_STATUS[m.kyc].tone}>{KYC_STATUS[m.kyc].label}</Status></Info>
        <Info k="Concierge">{concierge ? <span className="inline-flex items-center gap-1.5"><Avatar name={concierge.name} image={concierge.avatar} size={18} />{concierge.name.split(" ")[0]}</span> : "—"}</Info>
        <Info k="Phone">{m.phone}</Info>
      </dl>
      {!!m.preferences.length && (
        <div className="mt-7">
          <div className="label mb-2">Preferences</div>
          <dl className="space-y-2 text-[13px]">{m.preferences.map((p) => <Info key={p.label} k={p.label}>{p.value}</Info>)}</dl>
        </div>
      )}
      {!!m.interests.length && (
        <div className="mt-7">
          <div className="label mb-2">Interests</div>
          <div className="flex flex-wrap gap-1.5">{m.interests.map((i) => <span key={i} className="rounded-full px-2.5 py-1 text-[12px] shadow-[inset_0_0_0_1px_var(--color-line-strong)]">{i}</span>)}</div>
        </div>
      )}
      <div className="mt-7">
        <div className="label mb-2">Open requests</div>
        {open.length ? open.map((r) => (
          <Link key={r.id} href={`/requests/?id=${r.id}`} className="flex items-center gap-2.5 py-1.5 hover:text-tint">
            <img src={r.image} alt="" className="size-8 rounded-[8px] object-cover" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{r.title}</span><span className="text-[12px] text-ink-2">{r.ref}</span></span>
          </Link>
        )) : <p className="text-[13px] text-ink-3">None</p>}
      </div>
      <div className="mt-7">
        <div className="label mb-2">Team notes</div>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== m.notes && s.upsert("members", { ...m, notes }, "Notes saved")} placeholder="Only the team sees this" className="text-[13px]" />
      </div>
    </aside>
  );
}

function Info({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-3"><dt className="text-ink-2">{k}</dt><dd className="truncate text-right font-medium">{children}</dd></div>;
}
