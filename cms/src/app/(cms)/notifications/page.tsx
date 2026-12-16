"use client";

import { img } from "@/lib/asset";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Plus, Send } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Button, Card, Field, Input, Logo, PageHeader, Select, Status, Tabs, Textarea, cx } from "@/components/ui";
import { Confirm, Drawer } from "@/components/ui/sheet";
import { useDraft } from "@/components/catalog";
import { canEdit } from "@/lib/access";
import { date } from "@/lib/format";
import type { Campaign } from "@/lib/data/types";

const AUDIENCE: Record<Campaign["audience"], string> = { everyone: "Everyone", new: "New members, no plan", gold: "Gold members", platinum: "Platinum members", black: "Black members" };
const LINKS = [
  { value: "persimon://discover", label: "Discover" }, { value: "persimon://discover/drops", label: "Discover · Drops" }, { value: "persimon://ask", label: "Ask the concierge" },
  { value: "persimon://requests", label: "Requests" }, { value: "persimon://profile/plans", label: "Plans" },
];
const TONE = { draft: "orange", scheduled: "blue", sent: "green" } as const;

export default function Notifications() {
  const s = useCms();
  const editable = canEdit(useRole(), "notifications");
  const [id, setId] = useParam("id");
  const [fresh, setFresh] = useState<Campaign | null>(null);
  const [f, setF] = useState<"all" | Campaign["status"]>("all");
  const [isNew, setNew] = useParam("new");
  const blank = (): Campaign => ({ id: "", title: "", body: "", audience: "everyone", city: "All cities", link: "persimon://discover", status: "draft", sendAt: new Date(Date.now() + 86400000).toISOString() });
  useEffect(() => { if (isNew === "1" && editable) { setFresh(blank()); setNew(null); } }, [isNew]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = [...s.campaigns].sort((a, b) => +new Date(b.sendAt) - +new Date(a.sendAt));

  return (
    <div>
      <PageHeader title="Notifications" subtitle="Push messages to members' phones. Keep them rare and worth opening."
        actions={editable && <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setFresh(blank())}>New notification</Button>} />
      <div className="card overflow-hidden">
        <Tabs value={f} onChange={setF} tabs={[
          { value: "all", label: "All", count: s.campaigns.length },
          { value: "scheduled", label: "Scheduled", count: s.campaigns.filter((c) => c.status === "scheduled").length },
          { value: "draft", label: "Drafts", count: s.campaigns.filter((c) => c.status === "draft").length },
          { value: "sent", label: "Sent", count: s.campaigns.filter((c) => c.status === "sent").length },
        ]} />
        <table className="w-full text-[14px]">
          <thead><tr><th className="th">Notification</th><th className="th hidden md:table-cell">Sent to</th><th className="th text-right">When</th><th className="th text-right">Status</th></tr></thead>
          <tbody className="divide-y divide-[var(--color-edge)]">
            {list.filter((c) => f === "all" || c.status === f).map((c) => (
              <tr key={c.id} onClick={() => setId(c.id)} className="row">
                <td className="td"><div className="font-medium">{c.title}</div><div className="max-w-[460px] truncate text-[13px] text-ink-2">{c.body}</div></td>
                <td className="td hidden text-ink-2 md:table-cell">{AUDIENCE[c.audience]}{c.city !== "All cities" ? ` · ${c.city}` : ""}</td>
                <td className="td text-right text-ink-2">{c.status === "sent" ? `${c.opens}/${c.sent} opened` : date(c.sendAt)}</td>
                <td className="td text-right"><Status tone={TONE[c.status]}>{c.status[0].toUpperCase() + c.status.slice(1)}</Status></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Composer campaign={fresh ?? s.campaigns.find((c) => c.id === id) ?? null} editable={editable} onClose={() => { setFresh(null); setId(null); }} />
    </div>
  );
}

function Composer({ campaign, editable, onClose }: { campaign: Campaign | null; editable: boolean; onClose: () => void }) {
  const s = useCms();
  const { draft, set } = useDraft(campaign);
  const [sendNow, setSendNow] = useState(false);
  if (!draft) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const sent = draft.status === "sent";
  const reach = s.members.filter((m) => (draft.audience === "everyone" || (draft.audience === "new" ? !m.plan : m.plan === draft.audience)) && (draft.city === "All cities" || m.city === draft.city)).length;
  const commit = (status: Campaign["status"], msg: string) => {
    s.upsert("campaigns", { ...draft, id: draft.id || "c" + Date.now(), status, ...(status === "sent" ? { sendAt: new Date().toISOString(), sent: reach, opens: 0 } : {}) }, msg);
    onClose();
  };
  return (
    <Drawer open={!!campaign} onClose={onClose} eyebrow={sent ? "Sent" : draft.id ? "Edit notification" : "New notification"} title={draft.title || "Untitled"} width={780}
      footer={editable && !sent ? <>
        <div className="flex-1" />
        <Button onClick={() => commit("draft", "Saved as draft")}>Save draft</Button>
        <Button onClick={() => commit("scheduled", "Scheduled")} disabled={!draft.title}>Schedule</Button>
        <Button variant="primary" icon={<Send className="size-4" />} disabled={!draft.title} onClick={() => setSendNow(true)}>Send now</Button>
      </> : undefined}>
      <fieldset disabled={!editable || sent} className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_262px]">
        <Card title="Message"><div className="space-y-4">
          <Field label="Title" hint={`${draft.title.length}/50`}><Input maxLength={50} value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="Holiday drops are live" /></Field>
          <Field label="Message" hint={`${draft.body.length}/120`}><Textarea maxLength={120} value={draft.body} onChange={(e) => set({ body: e.target.value })} placeholder="One short sentence." /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Send to"><Select value={draft.audience} onChange={(audience: Campaign["audience"]) => set({ audience })} options={(Object.keys(AUDIENCE) as Campaign["audience"][]).map((k) => ({ value: k, label: AUDIENCE[k] }))} /></Field>
            <Field label="City"><Select value={draft.city} onChange={(city) => set({ city })} options={["All cities", ...s.cities.map((c) => c.name)]} /></Field>
            <Field label="Opens"><Select value={draft.link} onChange={(link) => set({ link })} options={LINKS} /></Field>
            <Field label="Send on"><Input type="datetime-local" value={draft.sendAt.slice(0, 16)} onChange={(e) => set({ sendAt: new Date(e.target.value).toISOString() })} /></Field>
          </div>
          <p className="rounded-[10px] bg-subtle px-3 py-2 text-[13px] text-ink-2">Reaches <span className="font-semibold text-ink">{reach}</span> {reach === 1 ? "member" : "members"}.</p>
        </div></Card>
        <div className="card p-4">
          <div className="mb-3 text-[13px] font-semibold">Lock screen</div>
          <div className="relative mx-auto h-[300px] w-[230px] overflow-hidden rounded-[30px] bg-cover bg-center px-3 pt-10 shadow-[0_0_0_7px_#1C1C1E]" style={{ backgroundImage: `url(${img("yacht")})` }}>
            <div className="text-center text-[44px] leading-none font-semibold tracking-[-0.03em] text-white/95">9:41</div>
            <motion.div key={draft.title + draft.body} initial={{ opacity: 0, y: -10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="mt-8 flex gap-2.5 rounded-[16px] bg-white/75 p-2.5 shadow-[0_8px_24px_rgb(0_0_0/.15)] backdrop-blur-xl">
              <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#FEF7F5]"><Logo size={20} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between text-[10px]"><span className="font-semibold tracking-[0.02em] uppercase">Persimon</span><span className="text-ink-2">now</span></div>
                <div className={cx("text-[12px] font-semibold", !draft.title && "text-ink-3")}>{draft.title || "Title"}</div>
                <div className={cx("line-clamp-3 text-[11.5px] leading-snug", !draft.body && "text-ink-3")}>{draft.body || "Message"}</div>
              </div>
            </motion.div>
          </div>
        </div>
      </fieldset>
      <Confirm open={sendNow} onClose={() => setSendNow(false)} onConfirm={() => commit("sent", `Sent to ${reach} members`)} title={`Send to ${reach} members now?`} text="Notifications can't be taken back once they arrive." action="Send now" danger={false} />
    </Drawer>
  );
}
