"use client";

import { motion } from "motion/react";
import { Plus, Star, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { Access, Spec } from "@/lib/data/types";
import { IconButton, Status, cx } from "@/components/ui";
import { PUBLISH } from "@/lib/status";
import type { Publish } from "@/lib/data/types";

/** Gallery card used by products and services. */
export function CatalogCard({ image, eyebrow, title, price, status, access, featured, onClick, index = 0 }: {
  image: string; eyebrow: string; title: string; price: string; status: Publish; access: Access; featured?: boolean; onClick: () => void; index?: number;
}) {
  return (
    <motion.button layout onClick={onClick} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: Math.min(index, 12) * 0.025, type: "spring", stiffness: 420, damping: 36 }}
      className="group card overflow-hidden p-2 text-left transition-shadow hover:shadow-[var(--shadow-card-hover)]">
      <div className="relative overflow-hidden rounded-[10px]">
        <img src={image} alt="" className={cx("aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.035]", status !== "published" && "opacity-60 saturate-50")} />
        {featured && <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-white/90 text-gold shadow backdrop-blur"><Star className="size-3.5 fill-current" /></span>}
        {access !== "all" && (
          <span className="absolute top-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em] text-white uppercase backdrop-blur">
            {access === "black" ? "Black only" : "Platinum +"}
          </span>
        )}
      </div>
      <div className="px-1.5 pt-2.5 pb-1">
        <div className="eyebrow">{eyebrow}</div>
        <div className="mt-0.5 truncate text-[14px] font-medium group-hover:text-tint">{title}</div>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <span className="truncate text-[13px] text-ink-2">{price}</span>
          <Status tone={PUBLISH[status].tone}>{PUBLISH[status].label}</Status>
        </div>
      </div>
    </motion.button>
  );
}

/** Label / value rows (product specs, member preferences). */
export function SpecEditor({ value, onChange, labelHint = "Label", valueHint = "Value" }: { value: Spec[]; onChange: (v: Spec[]) => void; labelHint?: string; valueHint?: string }) {
  const set = (i: number, patch: Partial<Spec>) => onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <div>
      <div className="divide-y divide-line">
        {value.map((s, i) => (
          <div key={i} className="group grid grid-cols-[140px_1fr_auto] items-center gap-3 py-1.5">
            <input value={s.label} onChange={(e) => set(i, { label: e.target.value })} placeholder={labelHint} className="min-w-0 bg-transparent py-1 text-ink-2 outline-none" />
            <input value={s.value} onChange={(e) => set(i, { value: e.target.value })} placeholder={valueHint} className="min-w-0 bg-transparent py-1 font-medium outline-none" />
            <IconButton label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="size-7 opacity-0 group-hover:opacity-100"><X className="size-3.5" /></IconButton>
          </div>
        ))}
      </div>
      <button onClick={() => onChange([...value, { label: "", value: "" }])} className="mt-1 flex items-center gap-2 py-1.5 text-[14px] text-tint"><Plus className="size-4" />Add a row</button>
    </div>
  );
}

/** Local draft for a drawer editor: edits stay local until Save. */
export function useDraft<T extends { id: string }>(source: T | null) {
  const [draft, setDraft] = useState<T | null>(source);
  useEffect(() => { if (source) setDraft(source); }, [source]);
  const set = (patch: Partial<T>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const dirty = !!draft && !!source && JSON.stringify(draft) !== JSON.stringify(source);
  return { draft, set, dirty, reset: () => setDraft(source) };
}

/** Labelled group inside an editor, separated by space rather than boxes. */
export function Group({ title, children, aside, description }: { title: string; children: ReactNode; aside?: ReactNode; description?: ReactNode }) {
  return (
    <section className="card">
      <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
        <div><h3 className="text-[15px] font-semibold">{title}</h3>{description && <p className="mt-0.5 text-[13px] text-ink-2">{description}</p>}</div>{aside}
      </header>
      <div className="px-5 pb-5">{children}</div>
    </section>
  );
}

/** Toolbar card above a list: tabs on top, filters below. */
export function Toolbar({ tabs, children }: { tabs?: ReactNode; children?: ReactNode }) {
  return (
    <div className="card mb-4 overflow-hidden">
      {tabs}
      {children && <div className="flex flex-wrap items-center gap-3 px-4 py-3">{children}</div>}
    </div>
  );
}

/** A phone-sized card showing how an item reads in the app. */
export function AppPreview({ image, eyebrow, title, price, locked }: { image: string; eyebrow: string; title: string; price: string; locked?: string }) {
  return (
    <div className="mx-auto w-[220px] overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_6px_#1C1C1E,var(--shadow-float)]">
      <div className="relative">
        <img src={image} alt="" className="aspect-square w-full object-cover" />
        {locked && <span className="absolute top-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-white uppercase backdrop-blur">{locked}</span>}
      </div>
      <div className="px-3.5 pt-2.5 pb-3.5">
        <div className="text-[9px] font-semibold tracking-[0.08em] text-gold uppercase">{eyebrow || "Brand"}</div>
        <div className="mt-0.5 line-clamp-2 text-[13px] leading-snug font-semibold">{title || "Untitled"}</div>
        <div className="mt-1 text-[12px] text-ink-2">{price}</div>
      </div>
    </div>
  );
}
