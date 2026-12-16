"use client";

import { img } from "@/lib/asset";
import { AnimatePresence } from "motion/react";
import { useMemo, useState } from "react";
import { ConciergeBell, Plus } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Button, ChipSelect, Empty, Field, Input, ListEditor, PageHeader, Search, Segmented, Select, Tabs } from "@/components/ui";
import { Confirm, Drawer, ImagePicker } from "@/components/ui/sheet";
import { AppPreview, CatalogCard, Group, Toolbar, useDraft } from "@/components/catalog";
import { canEdit } from "@/lib/access";
import { slug } from "@/lib/format";
import { ACCESS_LABEL } from "@/lib/status";
import type { Access, PlanId, Service } from "@/lib/data/types";

const CATEGORIES = ["Dining", "Stay", "Transport", "Shopping", "Experience", "Wellness", "Event"];
const UNITS = ["Guests", "Nights", "Hours", "Days", "People"];

export default function Services() {
  const { services, cities } = useCms();
  const role = useRole();
  const editable = canEdit(role, "services");
  const [id, setId] = useParam("id");
  const [city, setCity] = useState("all");
  const [kind, setKind] = useState<"all" | "service" | "event">("all");
  const [q, setQ] = useState("");
  const [fresh, setFresh] = useState<Service | null>(null);

  const list = useMemo(() => services
    .filter((x) => city === "all" || (city === "anywhere" ? !x.cityId : x.cityId === city))
    .filter((x) => kind === "all" || x.kind === kind)
    .filter((x) => !q || `${x.name} ${x.location} ${x.category}`.toLowerCase().includes(q.toLowerCase())), [services, city, kind, q]);

  const selected = fresh ?? services.find((x) => x.id === id) ?? null;

  return (
    <div>
      <PageHeader title="Services and events" subtitle="Experiences members book through their concierge. Each city's “Near you” list is set in Cities."
        actions={editable && <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setFresh({ id: "", kind: "service", name: "", category: "Dining", cityId: cities[0]?.id ?? null, location: cities[0]?.name ?? "", meta: "", priceFrom: 0, priceLabel: "", unit: "Guests", defaultQty: 2, includes: [], image: img("chef"), status: "draft", access: "all", complimentaryFor: [], updatedAt: new Date().toISOString() })}>New service</Button>} />
      <Toolbar tabs={<Tabs value={kind} onChange={setKind} tabs={[
        { value: "all", label: "All", count: services.length },
        { value: "service", label: "Services", count: services.filter((x) => x.kind === "service").length },
        { value: "event", label: "Events", count: services.filter((x) => x.kind === "event").length },
      ]} />}>
        <Select label="City" value={city} onChange={setCity} className="w-[170px]" options={[{ value: "all", label: "All cities" }, ...cities.map((c) => ({ value: c.id, label: c.name })), { value: "anywhere", label: "Anywhere" }]} />
        <Search value={q} onChange={setQ} placeholder="Search services" className="ml-auto w-[260px]" />
      </Toolbar>
      {list.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {list.map((x, i) => <CatalogCard key={x.id} index={i} image={x.image} eyebrow={`${x.kind === "event" ? "Event" : x.category} · ${x.location}`} title={x.name} price={x.priceLabel} status={x.status} access={x.access} onClick={() => setId(x.id)} />)}
          </AnimatePresence>
        </div>
      ) : <Empty icon={<ConciergeBell className="size-6" />} title="No services" text="Try another filter, or add a new service." />}
      <ServiceEditor service={selected} editable={editable} onClose={() => { setFresh(null); setId(null); }} onCreated={(sid) => { setFresh(null); setId(sid); }} />
    </div>
  );
}

function ServiceEditor({ service, editable, onClose, onCreated }: { service: Service | null; editable: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const s = useCms();
  const { draft, set, dirty } = useDraft(service);
  const [del, setDel] = useState(false);
  if (!draft) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const isNew = !draft.id;
  const inNear = s.cities.filter((c) => c.nearIds.includes(draft.id));
  const save = () => {
    const id = draft.id || slug(draft.name) || "s" + Date.now();
    s.upsert("services", { ...draft, id, updatedAt: new Date().toISOString() }, isNew ? `${draft.name} added` : `${draft.name} saved`);
    if (isNew) onCreated(id);
  };
  const suggestLabel = (from: number, unit: string) => (from ? `From € ${from.toLocaleString("en-US")}${unit === "Nights" ? " / night" : unit === "Hours" ? " / hour" : ""}` : "Complimentary");
  return (
    <Drawer open={!!service} onClose={onClose} eyebrow={isNew ? "New" : draft.kind === "event" ? "Event" : draft.category} title={draft.name || "Untitled"} width={640}
      footer={editable ? <>
        {!isNew && <Button variant="danger" onClick={() => setDel(true)}>Delete</Button>}
        <div className="flex-1" />
        <Button onClick={onClose}>{dirty || isNew ? "Discard" : "Close"}</Button>
        <Button variant="primary" disabled={(!dirty && !isNew) || !draft.name.trim()} onClick={save}>{isNew ? "Add" : "Save"}</Button>
      </> : <span className="text-[13px] text-ink-2">View only for your role</span>}>
      <fieldset disabled={!editable} className="min-w-0">
        <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_250px]">
          <div className="space-y-3">
            <Group title="Photo"><ImagePicker value={[draft.image]} max={1} onChange={(v) => set({ image: v.at(-1) ?? img("chef") })} aspect="16/10" /></Group>
            <Group title="Details">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Type" className="col-span-2"><Segmented value={draft.kind} onChange={(kind) => set({ kind })} options={[{ value: "service", label: "Service" }, { value: "event", label: "Event" }]} /></Field>
                <Field label="Name" className="col-span-2"><Input value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="Chef's table in Le Marais" /></Field>
                <Field label="Category"><Select value={draft.category} onChange={(category) => set({ category })} options={CATEGORIES} /></Field>
                <Field label="City"><Select value={draft.cityId ?? ""} onChange={(v) => set({ cityId: v || null, location: s.cities.find((c) => c.id === v)?.name ?? draft.location })} options={[...s.cities.map((c) => ({ value: c.id, label: c.name })), { value: "", label: "Anywhere" }]} /></Field>
                <Field label="Location shown" hint="e.g. “Rheingau · 40 min”"><Input value={draft.location} onChange={(e) => set({ location: e.target.value })} /></Field>
                <Field label={draft.kind === "event" ? "Date and time" : "Short detail"}><Input value={draft.meta} onChange={(e) => set({ meta: e.target.value })} placeholder={draft.kind === "event" ? "Sat, 5 Dec · 16:00" : "Tonight · 8 seats"} /></Field>
              </div>
            </Group>
            <Group title="Price and booking">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Starting price (€)" hint="0 means complimentary"><Input inputMode="decimal" value={draft.priceFrom || ""} onChange={(e) => { const n = Number(e.target.value.replace(/[^\d]/g, "")) || 0; set({ priceFrom: n, priceLabel: suggestLabel(n, draft.unit) }); }} placeholder="0" /></Field>
                <Field label="Price label"><Input value={draft.priceLabel} onChange={(e) => set({ priceLabel: e.target.value })} /></Field>
                <Field label="Members choose"><Select value={draft.unit} onChange={(unit) => set({ unit })} options={UNITS} /></Field>
                <Field label="Starting amount"><Input type="number" min={1} value={draft.defaultQty} onChange={(e) => set({ defaultQty: Number(e.target.value) })} /></Field>
              </div>
            </Group>
            <Group title="What's included"><ListEditor value={draft.includes} onChange={(includes) => set({ includes })} placeholder="Add an inclusion" /></Group>
            <Group title="In the app">
              <div className="space-y-4">
                <Field label="Status"><Segmented value={draft.status} onChange={(status) => set({ status })} options={[{ value: "published", label: "Live" }, { value: "draft", label: "Draft" }, { value: "hidden", label: "Hidden" }]} /></Field>
                <Field label="Who can see it"><Select value={draft.access} onChange={(access: Access) => set({ access })} options={(Object.keys(ACCESS_LABEL) as Access[]).map((k) => ({ value: k, label: ACCESS_LABEL[k] }))} /></Field>
                <Field label="Complimentary for" hint="These plans see “Included with …” instead of a price.">
                  <ChipSelect value={draft.complimentaryFor} onChange={(complimentaryFor: PlanId[]) => set({ complimentaryFor })} options={[{ value: "gold", label: "Gold" }, { value: "platinum", label: "Platinum" }, { value: "black", label: "Black" }]} />
                </Field>
                {!isNew && <p className="text-[13px] text-ink-2">{inNear.length ? `Shown under “Near you” in ${inNear.map((c) => c.name).join(", ")}.` : "Not in any city's “Near you” list yet. Add it in Cities."}</p>}
              </div>
            </Group>
          </div>
          <div className="card p-4 md:sticky md:top-0">
            <div className="mb-3 text-[13px] font-semibold">In the app</div>
            <AppPreview image={draft.image} eyebrow={`${draft.kind === "event" ? "Event" : draft.category} · ${draft.location}`} title={draft.name}
              price={draft.complimentaryFor.length ? `Included with ${draft.complimentaryFor[0][0].toUpperCase() + draft.complimentaryFor[0].slice(1)}` : draft.priceLabel}
              locked={draft.access === "all" ? undefined : draft.access === "black" ? "Black" : "Platinum"} />
          </div>
        </div>
      </fieldset>
      <Confirm open={del} onClose={() => setDel(false)} onConfirm={() => { s.remove("services", draft.id, `${draft.name} deleted`); onClose(); }} title={`Delete ${draft.name}?`} text="It disappears from the app and from every city's “Near you” list." />
    </Drawer>
  );
}
