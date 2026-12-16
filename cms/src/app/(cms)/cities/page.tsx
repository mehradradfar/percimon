"use client";

import { img } from "@/lib/asset";
import { motion, Reorder } from "motion/react";
import { useState } from "react";
import { GripVertical, MapPin, Plus, X } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Button, Card, Field, IconButton, Input, PageHeader, Switch, cx } from "@/components/ui";
import { Modal } from "@/components/ui/sheet";
import { canEdit } from "@/lib/access";
import { slug } from "@/lib/format";
import type { City } from "@/lib/data/types";

export default function Cities() {
  const s = useCms();
  const editable = canEdit(useRole(), "cities");
  const [id, setId] = useParam("id");
  const [adding, setAdding] = useState(false);
  const city = s.cities.find((c) => c.id === id) ?? s.cities[0];
  if (!city) return null;
  const near = city.nearIds.map((nid) => s.services.find((x) => x.id === nid)).filter(Boolean) as typeof s.services;
  const candidates = s.services.filter((x) => !city.nearIds.includes(x.id) && (x.cityId === city.id || !x.cityId));
  const save = (patch: Partial<City>, msg?: string) => s.upsert("cities", { ...city, ...patch }, msg);

  return (
    <div>
      <PageHeader title="Cities" subtitle="The app shows “Near you” from the member's current city. Pick what appears, and in which order."
        actions={editable && <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>Add city</Button>} />

      <div className="no-scrollbar -mx-1 mb-10 flex gap-3 overflow-x-auto px-1 pb-1">
        {s.cities.map((c) => (
          <button key={c.id} onClick={() => setId(c.id)} className="group relative h-[120px] w-[200px] shrink-0 overflow-hidden rounded-[16px] text-left">
            <img src={c.image} alt="" className={cx("absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105", !c.enabled && "grayscale")} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-3 left-3.5 text-white">
              <div className="text-[16px] font-semibold">{c.name}</div>
              <div className="text-[12px] text-white/75">{c.enabled ? `${c.nearIds.length} in Near you` : "Hidden in the app"}</div>
            </div>
            {c.id === city.id && <motion.div layoutId="city-on" className="absolute inset-0 rounded-[16px] ring-[2.5px] ring-tint ring-inset" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="card flex items-center justify-between gap-4 p-5">
            <div>
              <h2 className="text-[22px] font-semibold">{city.name}</h2>
              <p className="text-[13px] text-ink-2">{city.country}</p>
            </div>
            <label className="flex items-center gap-3 text-[14px]">
              Shown in the app
              <Switch label="Shown in the app" checked={city.enabled} disabled={!editable} onChange={(enabled) => save({ enabled }, `${city.name} ${enabled ? "shown" : "hidden"}`)} />
            </label>
          </div>

          <Card title="Near you" description="What members in this city see, in this order. Drag to reorder." flush>
            <Reorder.Group axis="y" values={city.nearIds} onReorder={(nearIds) => editable && save({ nearIds })} className="divide-y divide-[var(--color-edge)] pb-1">
              {near.map((x) => (
                <Reorder.Item key={x.id} value={x.id} className="group flex cursor-grab items-center gap-3 bg-surface px-5 py-2.5 active:cursor-grabbing" whileDrag={{ scale: 1.02, boxShadow: "var(--shadow-float)", borderRadius: 12 }}>
                  <GripVertical className="size-4 shrink-0 text-ink-3" />
                  <img src={x.image} alt="" className="size-11 rounded-[10px] object-cover" draggable={false} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium">{x.name}</div>
                    <div className="truncate text-[12px] text-ink-2">{x.kind === "event" ? "Event" : x.category} · {x.location} · {x.priceLabel}</div>
                  </div>
                  {editable && <IconButton label="Remove from Near you" onClick={() => save({ nearIds: city.nearIds.filter((n) => n !== x.id) })} className="opacity-0 group-hover:opacity-100"><X className="size-4" /></IconButton>}
                </Reorder.Item>
              ))}
            </Reorder.Group>
            {!near.length && <p className="px-5 py-4 text-[14px] text-ink-2">Nothing yet. Add services below.</p>}
          </Card>

          {editable && (
            <Card title="Add to Near you" description="Services in this city, or available anywhere.">
              {candidates.length ? (
                <div className="flex flex-wrap gap-2">
                  {candidates.map((x) => (
                    <button key={x.id} onClick={() => save({ nearIds: [...city.nearIds, x.id] }, `Added to ${city.name}`)}
                      className="flex items-center gap-2 rounded-full bg-surface py-1 pr-3.5 pl-1 text-[13px] shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition hover:text-tint hover:shadow-[inset_0_0_0_1px_var(--color-tint)]">
                      <img src={x.image} alt="" className="size-7 rounded-full object-cover" />{x.name}<Plus className="size-3.5" />
                    </button>
                  ))}
                </div>
              ) : <p className="text-[14px] text-ink-2">Every service for {city.name} is already in the list. New ones are added in Services.</p>}
            </Card>
          )}
        </div>

        <div className="card p-5 lg:sticky lg:top-8">
          <div className="mb-4 text-[13px] font-semibold">In the app</div>
          <div className="mx-auto w-[270px] overflow-hidden rounded-[34px] bg-white px-4 pt-5 pb-6 shadow-[0_0_0_8px_#1C1C1E,var(--shadow-float)]">
            <div className="flex items-baseline justify-between">
              <div className="text-[17px] font-semibold tracking-[-0.02em]">In {city.name}</div>
              <span className="flex items-center gap-1 text-[12px] text-tint"><MapPin className="size-3" />{city.name}</span>
            </div>
            <div className="no-scrollbar mt-3 -mr-4 flex gap-2.5 overflow-x-auto pr-4">
              {near.map((x) => (
                <motion.div key={x.id} layout className="w-[150px] shrink-0">
                  <img src={x.image} alt="" className="aspect-[4/5] w-full rounded-[12px] object-cover" />
                  <div className="mt-1.5 text-[8.5px] font-semibold tracking-[0.08em] text-gold uppercase">{x.kind === "event" ? "Event" : x.category}</div>
                  <div className="line-clamp-2 text-[12px] leading-tight font-semibold">{x.name}</div>
                  <div className="text-[11px] text-ink-2">{x.priceLabel}</div>
                </motion.div>
              ))}
              {!near.length && <div className="py-10 text-[12px] text-ink-3">The section is hidden when empty.</div>}
            </div>
          </div>
        </div>
      </div>
      <AddCity open={adding} onClose={() => setAdding(false)} onAdded={(cid) => { setAdding(false); setId(cid); }} />
    </div>
  );
}

function AddCity({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: (id: string) => void }) {
  const upsert = useCms((s) => s.upsert);
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const add = () => { const id = slug(name); upsert("cities", { id, name: name.trim(), country: country.trim(), enabled: false, image: img("villa"), nearIds: [] }, `${name} added`); setName(""); setCountry(""); onAdded(id); };
  return (
    <Modal open={open} onClose={onClose} title="Add a city" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!name.trim()} onClick={add}>Add city</Button></>}>
      <p className="mb-4 text-[13px] text-ink-2">New cities start hidden, so you can fill “Near you” before members see it.</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="City"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="London" autoFocus /></Field>
        <Field label="Country"><Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="United Kingdom" /></Field>
      </div>
    </Modal>
  );
}
