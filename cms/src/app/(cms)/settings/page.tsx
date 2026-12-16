"use client";

import { useState } from "react";
import { useCms } from "@/lib/data/store";
import { Annotated, Button, Field, Input, PageHeader, Select, Status, Switch } from "@/components/ui";
import { Confirm } from "@/components/ui/sheet";
import { eur } from "@/lib/format";

/** Settings follow the annotated layout: what it is on the left, the controls in a card on the right. */
export default function Settings() {
  const s = useCms();
  const st = s.settings;
  const [limit, setLimit] = useState(String(st.kycLimit));
  const [reset, setReset] = useState(false);

  return (
    <div className="max-w-[980px]">
      <PageHeader title="Settings" subtitle="App-wide settings. Changes apply in the app straight away." />

      <Annotated title="Identity checks" description="Purchases above this amount ask the member for a one-time identity check, through the verification partner, before payment.">
        <Field label="Check identity for purchases over (€)" hint={`Currently ${eur(st.kycLimit)}.`}>
          <div className="flex gap-2">
            <Input inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value.replace(/[^\d]/g, ""))} className="max-w-[200px]" />
            <Button disabled={Number(limit) === st.kycLimit || !Number(limit)} onClick={() => { s.setSettings({ kycLimit: Number(limit) }); s.toast("Limit saved"); }}>Save</Button>
          </div>
        </Field>
      </Annotated>

      <Annotated title="Concierge contact" description="Shown in the app under Help & contact, and used when location is off.">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Email"><Input defaultValue={st.supportEmail} onBlur={(e) => s.setSettings({ supportEmail: e.target.value })} /></Field>
          <Field label="Phone"><Input defaultValue={st.supportPhone} onBlur={(e) => s.setSettings({ supportPhone: e.target.value })} /></Field>
          <Field label="City when location is off"><Select value={st.defaultCity} onChange={(defaultCity) => s.setSettings({ defaultCity })} options={s.cities.map((c) => c.name)} /></Field>
          <Field label="Prices shown in"><Select value={st.currency} onChange={(currency) => s.setSettings({ currency })} options={["EUR", "USD", "GBP", "AED", "CHF"]} /></Field>
        </div>
      </Annotated>

      <Annotated title="Saved replies" description="Ready-made answers the team picks in the inbox. Keep them short and in Elena's voice.">
        <ul className="divide-y divide-[var(--color-edge)]">
          {s.replies.map((r) => (
            <li key={r.id} className="grid grid-cols-[150px_1fr_auto] items-start gap-3 py-3 first:pt-0">
              <Input defaultValue={r.title} onBlur={(e) => s.upsert("replies", { ...r, title: e.target.value })} />
              <textarea defaultValue={r.text} onBlur={(e) => s.upsert("replies", { ...r, text: e.target.value })} rows={2} className="field resize-y leading-relaxed" />
              <Button size="sm" variant="plain" className="mt-1 text-red hover:bg-red/5" onClick={() => s.remove("replies", r.id, "Reply removed")}>Remove</Button>
            </li>
          ))}
        </ul>
        <Button size="sm" className="mt-3" onClick={() => s.upsert("replies", { id: "r" + Date.now(), title: "New reply", text: "" })}>Add a reply</Button>
      </Annotated>

      <Annotated title="App" description="Switches that affect every member.">
        <div className="divide-y divide-[var(--color-edge)]">
          <Toggle title="Maintenance message" text="Shows “We'll be right back” in the app. Members can still message their concierge." checked={st.maintenance} onChange={(maintenance) => s.setSettings({ maintenance })} />
          <Toggle title="Live demo" text="Members sometimes reply after you write, so the inbox feels live. Turn off once the backend is connected." checked={st.liveDemo} onChange={(liveDemo) => s.setSettings({ liveDemo })} />
        </div>
      </Annotated>

      <Annotated title="Backend" description="Where the data lives.">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-medium">AWS Amplify</div>
            <div className="text-[13px] text-ink-2">Not connected yet. Changes are saved in this browser and work as a full preview.</div>
          </div>
          <Status tone="orange">Sample data</Status>
        </div>
        <div className="mt-5 flex items-center justify-between gap-4 pt-5 shadow-[inset_0_1px_0_var(--color-edge)]">
          <div>
            <div className="text-[14px] font-medium">Start over</div>
            <div className="text-[13px] text-ink-2">Bring back the original sample data. Your edits in this browser are lost.</div>
          </div>
          <Button variant="danger" onClick={() => setReset(true)}>Reset sample data</Button>
        </div>
      </Annotated>
      <Confirm open={reset} onClose={() => setReset(false)} onConfirm={() => { s.resetDemo(); s.toast("Sample data restored"); }} title="Reset the sample data?" text="Every change made in this browser is replaced with the original sample content." action="Reset" />
    </div>
  );
}

function Toggle({ title, text, checked, onChange }: { title: string; text: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-6 py-3.5 first:pt-0 last:pb-0">
      <div><div className="text-[14px] font-medium">{title}</div><div className="text-[13px] text-ink-2">{text}</div></div>
      <Switch label={title} checked={checked} onChange={onChange} />
    </div>
  );
}
