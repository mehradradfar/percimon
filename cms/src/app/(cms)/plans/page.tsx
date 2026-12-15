"use client";

import { useState } from "react";
import { useCms, useRole } from "@/lib/data/store";
import { Button, Field, Input, ListEditor, PageHeader, Section, Segmented, cx } from "@/components/ui";
import { PlanCard } from "@/components/plan-card";
import { useDraft } from "@/components/catalog";
import { canEdit } from "@/lib/access";
import { usd } from "@/lib/format";
import type { Plan, PlanId } from "@/lib/data/types";

export default function Plans() {
  const s = useCms();
  const editable = canEdit(useRole(), "plans");
  const [id, setId] = useState<PlanId>("gold");
  const plan = s.plans.find((p) => p.id === id)!;
  const { draft, set, dirty, reset } = useDraft<Plan>(plan);
  if (!draft) return null;
  const members = s.members.filter((m) => m.plan === id && m.status !== "lapsed").length;

  return (
    <div>
      <PageHeader title="Plans" subtitle="Gold, Platinum and Black are yearly subscriptions. What you write here is what members read on the plan cards."
        actions={editable && dirty ? <><Button onClick={reset}>Discard</Button><Button variant="primary" onClick={() => s.upsert("plans", draft, `${draft.name} plan saved`)}>Save {draft.name}</Button></> : undefined} />

      <div className="mb-10 grid grid-cols-3 gap-6">
        {s.plans.map((p) => {
          const n = s.members.filter((m) => m.plan === p.id && m.status !== "lapsed").length;
          return (
            <button key={p.id} onClick={() => setId(p.id)} className={cx("rounded-[14px] p-4 text-left transition", p.id === id ? "shadow-[inset_0_0_0_1.5px_var(--color-tint)]" : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-line-strong)]")}>
              <div className="text-[13px] font-semibold">{p.name}</div>
              <div className="tabular mt-1 text-[22px] font-semibold tracking-[-0.02em]">{n} <span className="text-[13px] font-normal text-ink-2">members</span></div>
              <div className="text-[12px] text-ink-2">{usd(n * p.priceYearly)} a year</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-14 lg:grid-cols-[1fr_auto]">
        <fieldset disabled={!editable} className="min-w-0">
          <Section title={`${draft.name} plan`}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price a year (USD)" hint={`Billed yearly. ${members} members renew at the new price.`}>
                <Input inputMode="decimal" value={draft.priceYearly} onChange={(e) => set({ priceYearly: Number(e.target.value.replace(/[^\d]/g, "")) || 0 })} />
              </Field>
              <Field label="Reply promise (minutes)" hint="Used for the inbox's “waiting too long” alerts.">
                <Input type="number" min={1} value={draft.replyMinutes} onChange={(e) => set({ replyMinutes: Number(e.target.value) })} />
              </Field>
            </div>
          </Section>
          <Section title="Services on the card" action={<span className="text-[12px] text-ink-2">Drag to reorder · up to 8</span>}>
            <ListEditor value={draft.services} onChange={(services) => set({ services })} max={8} placeholder="Add a service" />
          </Section>
          {!editable && <p className="text-[13px] text-ink-2">Only admins can change plans.</p>}
        </fieldset>
        <div className="lg:sticky lg:top-10 lg:self-start">
          <div className="label mb-3 text-center">In the app</div>
          <div className="rounded-[36px] bg-white p-3 shadow-[0_0_0_8px_#1C1C1E,var(--shadow-float)]">
            <PlanCard id={draft.id} name={draft.name} price={draft.priceYearly} services={draft.services} current={id === "gold"} />
          </div>
          <div className="mt-5 flex justify-center">
            <Segmented size="sm" value={id} onChange={setId} options={s.plans.map((p) => ({ value: p.id, label: p.name }))} />
          </div>
        </div>
      </div>
    </div>
  );
}
