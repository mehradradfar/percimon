"use client";

import { img } from "@/lib/asset";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { useState } from "react";
import { ChevronDown, GripVertical, MapPin, Plus, X } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { Card, Field, IconButton, Input, PageHeader, Segmented, Select, Switch, cx } from "@/components/ui";
import { ImagePicker } from "@/components/ui/sheet";
import { PlanCard } from "@/components/plan-card";
import { canEdit } from "@/lib/access";
import { eur } from "@/lib/format";
import type { HomeSection } from "@/lib/data/types";

const TYPE_LABEL: Record<HomeSection["type"], string> = {
  plans: "Plan cards", requests: "Member's requests", near: "Near you (automatic)", collection: "Products", drops: "Products, early access", editorial: "Feature banner",
};

export default function Content() {
  const s = useCms();
  const editable = canEdit(useRole(), "content");
  const [open, setOpen] = useState<string | null>(null);
  const [as, setAs] = useState<"new" | "member">("member");
  const save = (sec: HomeSection) => s.upsert("sections", sec);

  return (
    <div>
      <PageHeader title="Home content" subtitle="The sections on Discover, the first tab of the app. Drag to reorder; changes go live straight away." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_354px]">
        <Card title="Sections on Discover" description="Drag to reorder. Switch a section off to hide it." flush>
        <Reorder.Group axis="y" values={s.sections.map((x) => x.id)} onReorder={(ids) => editable && s.reorder("sections", ids)} className="divide-y divide-[var(--color-edge)] pb-1">
          {s.sections.map((sec) => (
            <Reorder.Item key={sec.id} value={sec.id} className="bg-surface px-5" whileDrag={{ scale: 1.015, boxShadow: "var(--shadow-float)", borderRadius: 14 }}>
              <div className="flex items-center gap-3 py-3.5">
                <GripVertical className="size-4 shrink-0 cursor-grab text-ink-3" />
                <button onClick={() => setOpen(open === sec.id ? null : sec.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <div className="min-w-0 flex-1">
                    <div className={cx("truncate text-[15px] font-medium", !sec.visible && "text-ink-3")}>{sec.title}</div>
                    <div className="truncate text-[12px] text-ink-2">{TYPE_LABEL[sec.type]} · {sec.audience === "everyone" ? "Everyone" : sec.audience === "new" ? "New members" : "Members with a plan"}</div>
                  </div>
                  <ChevronDown className={cx("size-4 text-ink-3 transition", open === sec.id && "rotate-180")} />
                </button>
                <Switch label={`Show ${sec.title}`} checked={sec.visible} disabled={!editable} onChange={(visible) => save({ ...sec, visible })} />
              </div>
              <AnimatePresence initial={false}>
                {open === sec.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: "spring", stiffness: 400, damping: 40 }} className="overflow-hidden">
                    <fieldset disabled={!editable} className="grid grid-cols-2 gap-4 pb-6 pl-7">
                      <Field label="Title"><Input value={sec.title} onChange={(e) => save({ ...sec, title: e.target.value })} /></Field>
                      <Field label="Who sees it"><Select value={sec.audience} onChange={(audience: HomeSection["audience"]) => save({ ...sec, audience })} options={[{ value: "everyone", label: "Everyone" }, { value: "members", label: "Members with a plan" }, { value: "new", label: "New members, no plan" }]} /></Field>
                      <Field label="Subtitle" className="col-span-2"><Input value={sec.subtitle} onChange={(e) => save({ ...sec, subtitle: e.target.value })} /></Field>
                      {(sec.type === "collection" || sec.type === "drops" || sec.type === "editorial") && <ItemPicker sec={sec} onChange={save} />}
                      {sec.type === "editorial" && <Field label="Banner image" className="col-span-2"><ImagePicker value={sec.image ? [sec.image] : []} max={1} aspect="16/9" onChange={(v) => save({ ...sec, image: v.at(-1) })} /></Field>}
                      {sec.type === "near" && <p className="col-span-2 text-[13px] text-ink-2">Filled automatically from the member&apos;s city. Edit the lists in Cities.</p>}
                    </fieldset>
                  </motion.div>
                )}
              </AnimatePresence>
            </Reorder.Item>
          ))}
        </Reorder.Group>
        </Card>

        <div className="card p-4 lg:sticky lg:top-8">
          <div className="mb-3 flex items-center justify-between"><span className="text-[13px] font-semibold">Preview</span><Segmented size="sm" value={as} onChange={setAs} options={[{ value: "member", label: "Gold member" }, { value: "new", label: "New member" }]} /></div>
          <Phone as={as} />
        </div>
      </div>
    </div>
  );
}

function ItemPicker({ sec, onChange }: { sec: HomeSection; onChange: (s: HomeSection) => void }) {
  const { products, services } = useCms();
  const pool = sec.type === "editorial" ? services.map((x) => ({ id: x.id, name: x.name, img: x.image })) : products.map((p) => ({ id: p.id, name: p.name, img: p.images[0] }));
  const chosen = sec.itemIds.map((id) => pool.find((p) => p.id === id)).filter(Boolean) as typeof pool;
  const rest = pool.filter((p) => !sec.itemIds.includes(p.id));
  return (
    <div className="col-span-2">
      <div className="label mb-2">{sec.type === "editorial" ? "Links to" : "Items, in order"}</div>
      <Reorder.Group axis="x" values={sec.itemIds} onReorder={(itemIds) => onChange({ ...sec, itemIds })} className="flex flex-wrap gap-2">
        {chosen.map((p) => (
          <Reorder.Item key={p.id} value={p.id} className="group relative w-[92px] cursor-grab">
            <img src={p.img} alt="" className="aspect-square w-full rounded-[10px] object-cover" draggable={false} />
            <div className="mt-1 line-clamp-1 text-[11px]">{p.name}</div>
            <IconButton label="Remove" onClick={() => onChange({ ...sec, itemIds: sec.itemIds.filter((x) => x !== p.id) })} className="absolute top-1 right-1 size-6 bg-white/90 opacity-0 shadow group-hover:opacity-100"><X className="size-3" /></IconButton>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      {!!rest.length && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {rest.map((p) => (
            <button key={p.id} onClick={() => onChange({ ...sec, itemIds: sec.type === "editorial" ? [p.id] : [...sec.itemIds, p.id] })} className="flex items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[12px] shadow-[inset_0_0_0_1px_var(--color-line-strong)] hover:text-tint">
              <img src={p.img} alt="" className="size-6 rounded-full object-cover" />{p.name}<Plus className="size-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** A live sketch of Discover with the current sections, in order. */
function Phone({ as }: { as: "new" | "member" }) {
  const s = useCms();
  const city = s.cities.find((c) => c.id === "frankfurt") ?? s.cities[0];
  const visible = s.sections.filter((x) => x.visible && (x.audience === "everyone" || (as === "new" ? x.audience === "new" : x.audience === "members")));
  const item = (id: string) => s.products.find((p) => p.id === id);
  return (
    <div className="mx-auto h-[620px] w-[300px] overflow-hidden rounded-[40px] bg-white shadow-[0_0_0_8px_#1C1C1E,var(--shadow-float)]">
      <div className="no-scrollbar h-full overflow-y-auto px-4 pt-10 pb-10">
        <div className="text-[9px] font-semibold tracking-[0.1em] text-ink-2 uppercase">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</div>
        <div className="flex items-end justify-between">
          <div className="text-[26px] font-bold tracking-[-0.03em]">Discover</div>
          {as === "member" && <span className="mb-1.5 text-[8.5px] font-semibold tracking-[0.12em] text-gold uppercase">◆ Gold member</span>}
        </div>
        <AnimatePresence initial={false}>
          {visible.map((sec) => (
            <motion.div key={sec.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 400, damping: 36 }} className="mt-6">
              {sec.type !== "editorial" && <div className="mb-2 flex items-baseline justify-between"><span className="text-[15px] font-semibold tracking-[-0.02em]">{sec.type === "near" ? `In ${city.name}` : sec.title}</span>{sec.type === "near" && <span className="flex items-center gap-0.5 text-[10px] text-tint"><MapPin className="size-2.5" />{city.name}</span>}</div>}
              {sec.type === "plans" && <div className="origin-top-left scale-[0.78]" style={{ height: 250 }}><div className="flex gap-2">{s.plans.slice(0, 2).map((p) => <PlanCard key={p.id} id={p.id} name={p.name} price={p.priceYearly} services={p.services.slice(0, 4)} width={240} />)}</div></div>}
              {sec.type === "requests" && <div className="divide-y divide-line">{s.requests.filter((r) => r.memberId === "nadia" && r.status !== "delivered").slice(0, 3).map((r) => (
                <div key={r.id} className="flex items-center gap-2 py-1.5"><img src={r.image} alt="" className="size-8 rounded-[7px] object-cover" /><div className="min-w-0 flex-1"><div className="truncate text-[11px] font-semibold">{r.title}</div><div className="text-[9.5px] text-tint">{r.status === "quoted" ? "Quote ready" : r.status === "paid" ? "Confirmed" : "Elena is on it"}</div></div></div>))}</div>}
              {sec.type === "near" && <div className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pr-4">{city.nearIds.map((id) => s.services.find((x) => x.id === id)).filter(Boolean).map((x) => (
                <div key={x!.id} className="w-[120px] shrink-0"><img src={x!.image} alt="" className="aspect-[4/5] w-full rounded-[10px] object-cover" /><div className="mt-1 line-clamp-2 text-[10.5px] leading-tight font-semibold">{x!.name}</div></div>))}</div>}
              {(sec.type === "collection" || sec.type === "drops") && <div className="grid grid-cols-2 gap-2">{sec.itemIds.map(item).filter(Boolean).slice(0, 4).map((p) => (
                <div key={p!.id}><img src={p!.images[0]} alt="" className="aspect-square w-full rounded-[10px] object-cover" /><div className="mt-1 text-[8px] font-semibold tracking-[0.08em] text-gold uppercase">{p!.brand}</div><div className="truncate text-[10.5px] font-semibold">{p!.name}</div><div className="text-[9.5px] text-ink-2">{p!.price ? eur(p!.price) : "Price on request"}</div></div>))}</div>}
              {sec.type === "editorial" && <div className="relative overflow-hidden rounded-[14px]"><img src={sec.image ?? img("chalet")} alt="" className="aspect-[4/3] w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><div className="absolute right-3 bottom-3 left-3 text-white"><div className="text-[14px] font-semibold">{sec.title}</div><div className="text-[10px] text-white/80">{sec.subtitle}</div></div></div>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
