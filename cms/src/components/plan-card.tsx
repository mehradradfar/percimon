import { Check } from "lucide-react";
import { motion } from "motion/react";
import type { PlanId } from "@/lib/data/types";
import { usd } from "@/lib/format";

/** The plan card exactly as members see it in the app (v2.3). */
export const PLAN_CARD: Record<PlanId, { bg: string; ink: string }> = {
  gold: { bg: "linear-gradient(150deg,#F1E3BF,#B48D47)", ink: "#3D2A0C" },
  platinum: { bg: "linear-gradient(150deg,#77838F,#262D35)", ink: "#F3F6F8" },
  black: { bg: "linear-gradient(150deg,#2E2E30,#0B0B0C)", ink: "#EFE3C6" },
};

export function PlanCard({ id, name, price, services, current, width = 282 }: { id: PlanId; name: string; price: number; services: string[]; current?: boolean; width?: number }) {
  const c = PLAN_CARD[id];
  return (
    <motion.div layout className="relative flex flex-col gap-3 overflow-hidden rounded-[24px] px-5 pt-5 pb-[22px] text-left" style={{ background: c.bg, color: c.ink, width }}>
      <motion.div aria-hidden className="pointer-events-none absolute -inset-y-10 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        initial={{ x: "-60%" }} animate={{ x: "520%" }} transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" }} />
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[13px] font-bold tracking-[0.18em] uppercase">
          <svg width="12" height="13" viewBox="0 0 30 32" aria-hidden><path d="M15 2.6 26.4 9.1v13.8L15 29.4 3.6 22.9V9.1z" fill="currentColor" /></svg>{name}
        </span>
        {current && <span className="rounded-[9px] px-2 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase shadow-[inset_0_0_0_1px_currentColor]">Your plan</span>}
      </div>
      <div className="text-[30px] leading-[34px] font-bold tracking-[-0.02em]">{usd(price)}<small className="text-[15px] font-medium tracking-normal opacity-70"> / year</small></div>
      <div className="flex flex-col gap-2 text-[15px] leading-5">
        {services.map((s, i) => (
          <motion.span key={s + i} layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2">
            <Check className="mt-0.5 size-[15px] shrink-0 opacity-85" strokeWidth={3} />{s}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}
