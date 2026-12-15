"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useHydrated } from "@/lib/hooks";
import { useCms } from "@/lib/data/store";
import { Logo } from "@/components/ui";
import { Toasts } from "@/components/ui/sheet";

function Splash() {
  return (
    <div className="fixed inset-0 grid place-items-center bg-white">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
        <Logo size={44} animate />
      </motion.div>
    </div>
  );
}

/** Restores saved data, then sends signed-out visitors to /login. */
export function Gate({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const session = useCms((s) => s.session);
  const path = usePathname();
  const router = useRouter();
  const onLogin = path.startsWith("/login");

  useEffect(() => {
    if (!hydrated) return;
    if (!session && !onLogin) router.replace("/login/");
    if (session && onLogin) router.replace("/");
  }, [hydrated, session, onLogin, router]);

  if (!hydrated || (!session && !onLogin) || (session && onLogin)) return <Splash />;
  return (
    <Suspense fallback={<Splash />}>
      {children}
      <Toasts />
    </Suspense>
  );
}
