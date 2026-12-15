"use client";

import { useState } from "react";
import { useCms } from "@/lib/data/store";
import { Button, Field, Input, PageHeader, Section, Select, Status, Switch } from "@/components/ui";
import { Confirm } from "@/components/ui/sheet";
import { eur } from "@/lib/format";

export default function Settings() {
  const s = useCms();
  const st = s.settings;
  const [limit, setLimit] = useState(String(st.kycLimit));
  const [reset, setReset] = useState(false);

  return (
    <div className="max-w-[760px]">
      <PageHeader title="Settings" subtitle="App-wide settings. Changes apply in the app straight away." />

      <Section title="Identity checks">
        <Field label="Check identity for purchases over (€)" hint={`Members confirm who they are in the app before paying more than ${eur(Number(limit) || 0)}.`}>
          <div className="flex gap-2">
            <Input inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value.replace(/[^\d]/g, ""))} className="max-w-[200px]" />
            <Button disabled={Number(limit) === st.kycLimit || !Number(limit)} onClick={() => { s.setSettings({ kycLimit: Number(limit) }); s.toast("Limit saved"); }}>Save</Button>
          </div>
        </Field>
      </Section>

      <Section title="Concierge contact">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Email"><Input defaultValue={st.supportEmail} onBlur={(e) => s.setSettings({ supportEmail: e.target.value })} /></Field>
          <Field label="Phone"><Input defaultValue={st.supportPhone} onBlur={(e) => s.setSettings({ supportPhone: e.target.value })} /></Field>
          <Field label="City when location is off"><Select value={st.defaultCity} onChange={(defaultCity) => s.setSettings({ defaultCity })} options={s.cities.map((c) => c.name)} /></Field>
          <Field label="Prices shown in"><Select value={st.currency} onChange={(currency) => s.setSettings({ currency })} options={["EUR", "USD", "GBP", "AED", "CHF"]} /></Field>
        </div>
      </Section>

      <Section title="Saved replies" action={<span className="text-[12px] text-ink-2">Used in the inbox</span>}>
        <ul className="divide-y divide-line">
          {s.replies.map((r) => (
            <li key={r.id} className="grid grid-cols-[160px_1fr_auto] items-start gap-3 py-3">
              <Input defaultValue={r.title} onBlur={(e) => s.upsert("replies", { ...r, title: e.target.value })} />
              <textarea defaultValue={r.text} onBlur={(e) => s.upsert("replies", { ...r, text: e.target.value })} rows={2} className="field resize-y leading-relaxed" />
              <Button size="sm" variant="plain" className="mt-1 text-red hover:bg-red/5" onClick={() => s.remove("replies", r.id, "Reply removed")}>Remove</Button>
            </li>
          ))}
        </ul>
        <Button size="sm" variant="plain" className="mt-2" onClick={() => s.upsert("replies", { id: "r" + Date.now(), title: "New reply", text: "" })}>Add a reply</Button>
      </Section>

      <Section title="App">
        <div className="divide-y divide-line">
          <Toggle title="Maintenance message" text="Shows “We'll be right back” in the app. Members can still message their concierge." checked={st.maintenance} onChange={(maintenance) => s.setSettings({ maintenance })} />
          <Toggle title="Live demo" text="Members sometimes reply after you write, so the inbox feels live. Turn off once the backend is connected." checked={st.liveDemo} onChange={(liveDemo) => s.setSettings({ liveDemo })} />
        </div>
      </Section>

      <Section title="Backend">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-medium">AWS Amplify</div>
            <div className="text-[13px] text-ink-2">Not connected yet. Everything you change is saved in this browser and works as a full preview.</div>
          </div>
          <Status tone="orange">Sample data</Status>
        </div>
        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-medium">Start over</div>
            <div className="text-[13px] text-ink-2">Bring back the original sample data. Your edits in this browser are lost.</div>
          </div>
          <Button variant="danger" onClick={() => setReset(true)}>Reset sample data</Button>
        </div>
      </Section>
      <Confirm open={reset} onClose={() => setReset(false)} onConfirm={() => { s.resetDemo(); s.toast("Sample data restored"); }} title="Reset the sample data?" text="Every change made in this browser is replaced with the original sample content." action="Reset" />
    </div>
  );
}

function Toggle({ title, text, checked, onChange }: { title: string; text: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-6 py-3.5">
      <div><div className="text-[14px] font-medium">{title}</div><div className="text-[13px] text-ink-2">{text}</div></div>
      <Switch label={title} checked={checked} onChange={onChange} />
    </div>
  );
}
