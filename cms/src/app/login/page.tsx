"use client";

import { img } from "@/lib/asset";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { useCms } from "@/lib/data/store";
import { Avatar, Button, Logo, cx } from "@/components/ui";
import { ROLE_LABEL } from "@/lib/access";

/** Email + one-time code, like the app. Cognito replaces this when the backend exists. */
export default function Login() {
  const staff = useCms((s) => s.staff);
  const signIn = useCms((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const codeRef = useRef<HTMLInputElement>(null);
  const match = staff.find((s) => s.email.toLowerCase() === email.trim().toLowerCase());

  const sendCode = () => {
    if (!match) { setError("That email isn't on the Persimon team."); return; }
    setError(""); setStep("code");
    setTimeout(() => setCode("482913"), 900); // stands in for the code arriving
  };
  useEffect(() => { if (step === "code") codeRef.current?.focus(); }, [step]);
  useEffect(() => { if (code.length === 6 && match) { const t = setTimeout(() => signIn(match.id), 450); return () => clearTimeout(t); } }, [code, match, signIn]);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-8 py-10 sm:px-16">
        <div className="flex items-center gap-2.5"><Logo size={26} animate /><span className="text-[15px] font-semibold tracking-[-0.02em]">Persimon</span><span className="text-[15px] text-ink-3">CMS</span></div>
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-[380px]">
            <AnimatePresence mode="wait">
              {step === "email" ? (
                <motion.div key="email" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
                  <div className="eyebrow mb-2">Team sign-in</div>
                  <h1 className="text-[32px] leading-tight font-semibold">Welcome back.</h1>
                  <p className="mt-2 text-[15px] text-ink-2">We&apos;ll send a sign-in code to your work email.</p>
                  <form className="mt-8" onSubmit={(e) => { e.preventDefault(); sendCode(); }}>
                    <input type="email" autoFocus value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="name@persimon.co" className="field h-12 text-[16px]" />
                    {error && <p className="mt-2 text-[13px] text-red">{error}</p>}
                    <Button variant="primary" size="lg" className="mt-4 w-full" disabled={!email.includes("@")}>Continue</Button>
                  </form>
                  <div className="mt-10">
                    <div className="label mb-2">Demo accounts</div>
                    <div className="divide-y divide-line">
                      {staff.filter((s) => ["mehrad", "elena", "leo"].includes(s.id)).map((s) => (
                        <button key={s.id} onClick={() => { setEmail(s.email); setError(""); }} className="flex w-full items-center gap-3 py-2.5 text-left transition hover:text-tint">
                          <Avatar name={s.name} image={s.avatar} size={30} />
                          <span className="flex-1"><span className="block text-[14px] font-medium">{s.name}</span><span className="block text-[12px] text-ink-2">{s.email}</span></span>
                          <span className="text-[12px] text-ink-2">{ROLE_LABEL[s.role]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="code" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.25 }}>
                  <button onClick={() => { setStep("email"); setCode(""); }} className="-ml-1 mb-6 inline-flex items-center gap-1 text-[14px] font-medium text-tint"><ArrowLeft className="size-4" />Back</button>
                  <h1 className="text-[32px] leading-tight font-semibold">Check your email.</h1>
                  <p className="mt-2 text-[15px] text-ink-2">Enter the 6-digit code we sent to <span className="text-ink">{email}</span>.</p>
                  <div className="relative mt-8" onClick={() => codeRef.current?.focus()}>
                    <input ref={codeRef} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code"
                      className="absolute inset-0 opacity-0" aria-label="Sign-in code" />
                    <div className="flex gap-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <motion.div key={i} animate={code[i] ? { scale: [1, 1.08, 1] } : {}} transition={{ duration: 0.2, delay: i * 0.04 }}
                          className={cx("tabular grid h-14 flex-1 place-items-center rounded-[12px] text-[22px] font-semibold",
                            code.length === i ? "shadow-[inset_0_0_0_1.5px_var(--color-tint)]" : "shadow-[inset_0_0_0_1px_var(--color-line-strong)]")}>
                          {code[i] ?? ""}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-[13px] text-ink-3">{code.length === 6 ? "Signing you in…" : "The code fills in automatically in this demo."}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="text-[12px] text-ink-3">For the Persimon team only. Sign-in moves to AWS Cognito when the backend is ready.</p>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <motion.img src={img("yacht")} alt="" className="absolute inset-0 size-full object-cover" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.32, 0.72, 0, 1] }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <motion.div className="absolute right-12 bottom-12 left-12 text-white" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
          <div className="text-[11px] font-semibold tracking-[0.12em] text-[#E8D3A8] uppercase">◆ Persimon</div>
          <p className="mt-3 max-w-md text-[26px] leading-snug font-medium tracking-[-0.02em]">Everything members see in the app, and every conversation behind it, in one place.</p>
        </motion.div>
      </div>
    </div>
  );
}
