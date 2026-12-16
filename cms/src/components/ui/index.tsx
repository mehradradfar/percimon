"use client";

import { clsx } from "clsx";
import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { motion } from "motion/react";
import { ChevronDown, GripVertical, Plus, X } from "lucide-react";
import type { PlanId } from "@/lib/data/types";
import { initials } from "@/lib/format";

export const cx = clsx;

/* ---------- brand ---------- */

const HEX_CENTERS: [number, number][] = [[0, 0], [-38.1, -66], [38.1, -66], [76.2, 0], [38.1, 66], [-38.1, 66], [-76.2, 0]];
const hexPath = (x: number, y: number, r = 40) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 180) * (60 * k - 90);
    return `${k ? "L" : "M"}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join("") + "Z";

/** The Persimon mark: seven hexagons, the centre one in the secondary colour. */
export function Logo({ size = 28, c0 = "#E4572E", c1 = "#89341C", animate = false }: { size?: number; c0?: string; c1?: string; animate?: boolean }) {
  return (
    <svg width={size} height={size * 0.915} viewBox="-118 -108 236 216" aria-hidden>
      {HEX_CENTERS.map(([x, y], i) => (
        <motion.path key={i} d={hexPath(x, y)} fill={i ? c1 : c0}
          initial={animate ? { opacity: 0, scale: 0.4 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: animate ? 0.05 * i : 0, type: "spring", stiffness: 380, damping: 22 }}
          style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }} />
      ))}
    </svg>
  );
}

export const PLAN_COLORS: Record<PlanId, [string, string, string]> = {
  gold: ["#EBD9AE", "#A27C38", "#3D2A0C"],
  platinum: ["#8794A1", "#2C343D", "#FFFFFF"],
  black: ["#3A3A3C", "#0B0B0C", "#E8D3A8"],
};

/** Hexagon avatar in the plan colour, like the app's Profile tab. Outline when there's no plan. */
export function HexAvatar({ name, plan, size = 32, image }: { name: string; plan: PlanId | null; size?: number; image?: string }) {
  const id = useId().replace(/:/g, "");
  const c = plan ? PLAN_COLORS[plan] : null;
  const path = "M15 2.6 26.4 9.1v13.8L15 29.4 3.6 22.9V9.1z";
  return (
    <svg width={size} height={Math.round(size * 1.07)} viewBox="0 0 30 32" className="shrink-0 text-ink-3" aria-label={plan ? `${plan} member` : "No plan"}>
      <defs>
        {c && <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>}
        {image && <clipPath id={`c${id}`}><path d={path} /></clipPath>}
      </defs>
      <path d={path} fill={c ? `url(#g${id})` : "none"} stroke={c ? `url(#g${id})` : "currentColor"} strokeWidth={c ? 2.6 : 1.4} strokeLinejoin="round" />
      {image ? (
        <image href={image} x="3.6" y="2.6" width="22.8" height="26.8" preserveAspectRatio="xMidYMid slice" clipPath={`url(#c${id})`} />
      ) : (
        <text x="15" y="19.4" textAnchor="middle" fontSize="9" fontWeight="700" fill={c ? c[2] : "#6E6E73"} style={{ letterSpacing: 0 }}>{initials(name)}</text>
      )}
    </svg>
  );
}

export function PlanBadge({ plan, size = "sm" }: { plan: PlanId | null; size?: "sm" | "md" }) {
  if (!plan) return <span className="text-[12px] text-ink-3">No plan</span>;
  const c = PLAN_COLORS[plan];
  return (
    <span className={cx("inline-flex items-center gap-1.5 font-semibold", size === "sm" ? "text-[12px]" : "text-[13px]")} style={{ color: plan === "gold" ? "#8A6526" : plan === "platinum" ? "#3B4652" : "#1C1C1E" }}>
      <svg width="10" height="11" viewBox="0 0 30 32" aria-hidden><path d="M15 2.6 26.4 9.1v13.8L15 29.4 3.6 22.9V9.1z" fill={c[1]} /></svg>
      {plan[0].toUpperCase() + plan.slice(1)}
    </span>
  );
}

export function Avatar({ name, image, size = 28, online }: { name: string; image?: string; size?: number; online?: boolean }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <span className="grid size-full place-items-center rounded-full text-[11px] font-semibold text-tint" style={{ boxShadow: "inset 0 0 0 1px rgb(137 52 28 / .25)", fontSize: size * 0.38 }}>{initials(name)}</span>
      )}
      {online !== undefined && (
        <span className={cx("absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-white", online ? "bg-green" : "bg-ink-3")} />
      )}
    </span>
  );
}

/* ---------- controls ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "plain" | "danger" | "dark"; size?: "sm" | "md" | "lg"; icon?: ReactNode };

export function Button({ variant = "secondary", size = "md", icon, className, children, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cx(
        "inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition active:scale-[.97] disabled:opacity-40 disabled:active:scale-100",
        size === "sm" && "h-7 px-3 text-[13px]",
        size === "md" && "h-9 px-4 text-[14px]",
        size === "lg" && "h-11 px-6 text-[15px]",
        variant === "primary" && "bg-tint text-white hover:bg-[#7a2e19]",
        variant === "dark" && "bg-ink text-white hover:bg-black",
        variant === "secondary" && "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--color-line-strong)] hover:shadow-[inset_0_0_0_1px_rgb(60_60_67/.4)]",
        variant === "plain" && "px-2 text-tint hover:bg-tint-wash",
        variant === "danger" && "bg-surface text-red shadow-[inset_0_0_0_1px_rgb(192_57_43/.35)] hover:bg-red/5",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button {...p} aria-label={label} title={label}
      className={cx("grid size-8 shrink-0 place-items-center rounded-full text-ink-2 transition hover:bg-tint-wash hover:text-tint active:scale-95", className)}>
      {children}
    </button>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="label mb-1.5 block">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-ink-3">{hint}</span>}
    </label>
  );
}

export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx("field h-9", className)} />;
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cx("field min-h-[84px] resize-y leading-relaxed", className)} />;

export function Select<T extends string>({ value, onChange, options, className, label }: { value: T; onChange: (v: T) => void; options: (T | { value: T; label: string })[]; className?: string; label?: string }) {
  return (
    <span className={cx("relative inline-block shrink-0", className ?? "w-full")}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className="field h-9 w-full cursor-pointer appearance-none pr-8">
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          return <option key={v} value={v}>{typeof o === "string" ? o : o.label}</option>;
        })}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-3" />
    </span>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cx("relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-300", checked ? "bg-tint" : "bg-[#E5E5EA]")}>
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 34 }}
        className="absolute top-[2px] size-[22px] rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/.18)]" style={{ left: checked ? 20 : 2 }} />
    </button>
  );
}

/** iOS-style segmented control, outline only; the selected segment is filled with the tint. */
export function Segmented<T extends string>({ value, onChange, options, size = "md" }: { value: T; onChange: (v: T) => void; options: (T | { value: T; label: ReactNode })[]; size?: "sm" | "md" }) {
  const id = useId();
  return (
    <div className={cx("inline-flex rounded-full bg-surface p-[3px] shadow-[inset_0_0_0_1px_var(--color-line)]", size === "sm" ? "text-[12px]" : "text-[13px]")}>
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const on = v === value;
        return (
          <button key={v} onClick={() => onChange(v)} className={cx("relative rounded-full font-medium transition-colors", size === "sm" ? "h-6 px-2.5" : "h-7 px-3.5", on ? "text-white" : "text-ink-2 hover:text-ink")}>
            {on && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-tint" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{typeof o === "string" ? o : o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type Tone = "green" | "orange" | "red" | "tint" | "gray" | "blue" | "gold";
const TONE: Record<Tone, string> = { green: "text-green", orange: "text-orange", red: "text-red", tint: "text-tint", gray: "text-ink-2", blue: "text-blue", gold: "text-gold" };
const DOT: Record<Tone, string> = { green: "bg-green", orange: "bg-orange", red: "bg-red", tint: "bg-tint", gray: "bg-ink-3", blue: "bg-blue", gold: "bg-gold" };

const PILL: Record<Tone, string> = {
  green: "bg-green/10 text-green", orange: "bg-orange/10 text-orange", red: "bg-red/10 text-red", tint: "bg-tint/10 text-tint",
  gray: "bg-ink/[.06] text-ink-2", blue: "bg-blue/10 text-blue", gold: "bg-gold/12 text-[#7E5F28]",
};

/** Status as a soft tinted pill with a dot: readable at a glance in tables and boards. */
export function Status({ tone, children, pulse }: { tone: Tone; children: ReactNode; pulse?: boolean }) {
  return (
    <span className={cx("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[12px] font-medium whitespace-nowrap", PILL[tone])}>
      <span className="relative flex size-1.5">
        {pulse && <span className={cx("absolute inline-flex size-full animate-ping rounded-full opacity-60", DOT[tone])} />}
        <span className={cx("relative inline-flex size-1.5 rounded-full", DOT[tone])} />
      </span>
      {children}
    </span>
  );
}

export function Count({ n, tone = "tint" }: { n: number; tone?: "tint" | "gray" }) {
  if (!n) return null;
  return <span className={cx("tabular grid h-[18px] min-w-[18px] place-items-center rounded-full px-1.5 text-[11px] font-semibold", tone === "tint" ? "bg-tint text-white" : "text-ink-2")}>{n}</span>;
}

/* ---------- layout ---------- */

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-rise">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-[12px] font-medium text-ink-2">{eyebrow}</div>}
        <h1 className="text-[26px] font-semibold leading-tight">{title}</h1>
        {subtitle && <p className="mt-1 max-w-[720px] text-[14px] text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, action, children, className }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("mb-10", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-[17px] font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center animate-fade">
      {icon && <div className="mb-3 text-ink-3">{icon}</div>}
      <div className="text-[15px] font-semibold">{title}</div>
      {text && <p className="mt-1 max-w-sm text-[13px] text-ink-2">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Search({ value, onChange, placeholder = "Search", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cx("relative", className)}>
      <svg className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field h-9 rounded-[10px] pl-9" />
    </div>
  );
}

/* ---------- editors ---------- */

/** Editable list of strings with drag-to-reorder (plan services, "included" lines, tags). */
export function ListEditor({ value, onChange, placeholder = "Add a line", max = 12 }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; max?: number }) {
  const [draft, setDraft] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  const add = () => { const t = draft.trim(); if (!t || value.length >= max) return; onChange([...value, t]); setDraft(""); };
  return (
    <div>
      <ul className="divide-y divide-line">
        {value.map((v, i) => (
          <li key={i} draggable onDragStart={() => setDrag(i)} onDragEnd={() => setDrag(null)}
            onDragOver={(e) => { e.preventDefault(); if (drag === null || drag === i) return; const n = [...value]; const [x] = n.splice(drag, 1); n.splice(i, 0, x); setDrag(i); onChange(n); }}
            className={cx("group flex items-center gap-2 py-1.5", drag === i && "opacity-40")}>
            <GripVertical className="size-4 shrink-0 cursor-grab text-ink-3" />
            <input value={v} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} className="min-w-0 flex-1 bg-transparent py-1 outline-none" />
            <IconButton label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="size-7 opacity-0 group-hover:opacity-100"><X className="size-3.5" /></IconButton>
          </li>
        ))}
      </ul>
      {value.length < max && (
        <div className="mt-1 flex items-center gap-2 py-1.5">
          <Plus className="size-4 shrink-0 text-tint" />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} onBlur={add}
            placeholder={placeholder} className="min-w-0 flex-1 bg-transparent py-1 text-tint outline-none placeholder:text-tint/70" />
        </div>
      )}
    </div>
  );
}

/** Tags as outlined chips with an inline input. */
export function TagInput({ value, onChange, placeholder = "Add" }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => { const t = draft.trim(); if (t && !value.includes(t)) onChange([...value, t]); setDraft(""); };
  return (
    <div className="field flex min-h-9 flex-wrap items-center gap-1.5 py-1.5">
      {value.map((t) => (
        <span key={t} className="inline-flex h-6 items-center gap-1 rounded-full pr-1 pl-2.5 text-[12px] font-medium shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
          {t}
          <button onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`} className="grid size-4 place-items-center rounded-full text-ink-3 hover:text-ink"><X className="size-3" /></button>
        </span>
      ))}
      <input value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={add}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1)); }}
        placeholder={placeholder} className="min-w-[80px] flex-1 bg-transparent outline-none placeholder:text-ink-3" />
    </div>
  );
}

/** Pills for choosing several values from a fixed set. */
export function ChipSelect<T extends string>({ value, onChange, options }: { value: T[]; onChange: (v: T[]) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button key={o.value} onClick={() => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value])}
            className={cx("h-7 rounded-full px-3 text-[13px] font-medium transition", on ? "bg-tint text-white" : "text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line-strong)] hover:text-ink")}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- surfaces ---------- */

/** A white card on the canvas: the unit of grouping everywhere in the CMS. */
export function Card({ title, description, action, children, footer, flush, className }: {
  title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; footer?: ReactNode; flush?: boolean; className?: string;
}) {
  return (
    <section className={cx("card animate-rise", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-ink-2">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cx(!flush && "px-5 pb-5", !flush && !title && !action && "pt-5")}>{children}</div>
      {footer && <footer className="flex items-center justify-end gap-2 rounded-b-[14px] bg-subtle px-5 py-3 shadow-[inset_0_1px_0_var(--color-edge)]">{footer}</footer>}
    </section>
  );
}

/** Underline tabs with counts, for queues and table filters. */
export function Tabs<T extends string>({ value, onChange, tabs, className, dense }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string; count?: number }[]; className?: string; dense?: boolean }) {
  const id = useId();
  return (
    <div role="tablist" className={cx("no-scrollbar flex overflow-x-auto shadow-[inset_0_-1px_0_var(--color-edge)]", dense ? "gap-3.5 px-4" : "gap-5 px-5", className)}>
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} role="tab" aria-selected={on} onClick={() => onChange(t.value)}
            className={cx("relative flex h-10 shrink-0 items-center gap-1.5 text-[13px] font-medium transition-colors", on ? "text-ink" : "text-ink-2 hover:text-ink")}>
            {t.label}
            {t.count !== undefined && <span className={cx("tabular rounded-full px-1.5 text-[11px] leading-[18px]", on ? "bg-tint text-white" : "bg-ink/[.06] text-ink-2")}>{t.count}</span>}
            {on && <motion.span layoutId={id} className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-tint" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
          </button>
        );
      })}
    </div>
  );
}

/** A number that matters, in its own card. Clickable when it leads somewhere. */
export function StatCard({ label, value, sub, tone, onClick, icon }: { label: string; value: ReactNode; sub?: ReactNode; tone?: Tone; onClick?: () => void; icon?: ReactNode }) {
  const C = onClick ? "button" : "div";
  return (
    <C onClick={onClick} className={cx("card block w-full p-5 text-left animate-rise", onClick && "transition-shadow hover:shadow-[var(--shadow-card-hover)]")}>
      <div className="flex items-center justify-between text-[13px] font-medium text-ink-2">{label}{icon && <span className="text-ink-3">{icon}</span>}</div>
      <div className="tabular mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em]">{value}</div>
      {sub && <div className={cx("mt-2 text-[12px]", tone ? TONE[tone] : "text-ink-2")}>{sub}</div>}
    </C>
  );
}

/** Settings layout: what it is on the left, the controls in a card on the right. */
export function Annotated({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-4 py-6 md:grid-cols-[260px_1fr] md:gap-10 [&+&]:shadow-[inset_0_1px_0_var(--color-edge)]">
      <div>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{description}</p>}
      </div>
      <div className="card p-5">{children}</div>
    </div>
  );
}

/** Label / value rows inside a card. */
export function Props({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="divide-y divide-[var(--color-edge)] text-[14px]">
      {rows.map(([k, v], i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"><dt className="text-ink-2">{k}</dt><dd className="min-w-0 truncate text-right font-medium">{v}</dd></div>
      ))}
    </dl>
  );
}

export function Kpi({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: Tone }) {
  return (
    <div className="min-w-0">
      <div className="label">{label}</div>
      <div className="tabular mt-1 text-[28px] font-semibold leading-none tracking-[-0.03em]">{value}</div>
      {sub && <div className={cx("mt-1.5 text-[12px]", tone ? TONE[tone] : "text-ink-2")}>{sub}</div>}
    </div>
  );
}
