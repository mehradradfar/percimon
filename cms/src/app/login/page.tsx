"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { useCms } from "@/lib/data/store";
import { Avatar, Button, Logo, cx } from "@/components/ui";
import { ROLE_LABEL } from "@/lib/access";

/** Email + one-time code, like the app. Everything centred on the canvas; Cognito replaces this later. */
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
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <motion.div className="mb-7 flex flex-col items-center text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Logo size={44} animate />
        <div className="mt-4 text-[15px] font-semibold tracking-[-0.01em]">Persimon <span className="font-normal text-ink-3">CMS</span></div>
      </motion.div>

      <div className="card w-full max-w-[400px] p-8">
        <AnimatePresence mode="wait">
          {step === "email" ? (
            <motion.div key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.22 }} className="text-center">
              <h1 className="text-[24px] leading-tight font-semibold">Welcome back</h1>
              <p className="mt-1.5 text-[14px] text-ink-2">We&apos;ll send a sign-in code to your work email.</p>
              <form className="mt-6 text-left" onSubmit={(e) => { e.preventDefault(); sendCode(); }}>
                <label className="label mb-1.5 block" htmlFor="email">Work email</label>
                <input id="email" type="email" autoFocus value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="name@persimon.co" className="field h-11 text-[15px]" />
                {error && <p className="mt-2 text-[13px] text-red">{error}</p>}
                <Button variant="primary" size="lg" className="mt-4 w-full" disabled={!email.includes("@")}>Continue</Button>
              </form>
            </motion.div>
          ) : (
            <motion.div key="code" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.22 }} className="text-center">
              <h1 className="text-[24px] leading-tight font-semibold">Check your email</h1>
              <p className="mt-1.5 text-[14px] text-ink-2">Enter the 6-digit code sent to <span className="text-ink">{email}</span>.</p>
              <div className="relative mt-6" onClick={() => codeRef.current?.focus()}>
                <input ref={codeRef} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code"
                  className="absolute inset-0 opacity-0" aria-label="Sign-in code" />
                <div className="flex justify-center gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.div key={i} animate={code[i] ? { scale: [1, 1.08, 1] } : {}} transition={{ duration: 0.2, delay: i * 0.04 }}
                      className={cx("tabular grid h-13 w-11 place-items-center rounded-[10px] text-[20px] font-semibold",
                        code.length === i ? "shadow-[inset_0_0_0_1.5px_var(--color-tint)]" : "shadow-[inset_0_0_0_1px_var(--color-line-strong)]")}>
                      {code[i] ?? ""}
                    </motion.div>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-[13px] text-ink-3">{code.length === 6 ? "Signing you in…" : "In this preview the code fills in by itself."}</p>
              <button onClick={() => { setStep("email"); setCode(""); }} className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-tint"><ArrowLeft className="size-3.5" />Use another email</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {step === "email" && (
        <div className="mt-6 w-full max-w-[400px]">
          <div className="mb-2 text-center text-[12px] font-medium text-ink-2">Or try a demo account</div>
          <div className="grid grid-cols-3 gap-2">
            {staff.filter((s) => ["mehrad", "elena", "leo"].includes(s.id)).map((s) => (
              <button key={s.id} onClick={() => { setEmail(s.email); setError(""); }}
                className={cx("card flex flex-col items-center gap-1.5 px-2 py-3 transition-shadow hover:shadow-[var(--shadow-card-hover)]", email === s.email && "shadow-[0_0_0_1.5px_var(--color-tint),var(--shadow-card)]")}>
                <Avatar name={s.name} image={s.avatar} size={30} />
                <span className="text-[12px] font-medium">{s.name.split(" ")[0]}</span>
                <span className="text-[11px] text-ink-2">{ROLE_LABEL[s.role]}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="mt-8 text-center text-[12px] text-ink-3">For the Persimon team only.</p>
    </div>
  );
}
