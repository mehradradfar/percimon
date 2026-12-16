"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Check, ExternalLink, X } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { Button, Field, HexAvatar, PageHeader, Status, Tabs, Textarea } from "@/components/ui";
import { Modal } from "@/components/ui/sheet";
import { canOpen } from "@/lib/access";
import { ago, eur } from "@/lib/format";
import { KYC_STATUS } from "@/lib/status";
import type { KycCheck } from "@/lib/data/types";

export default function Verification() {
  const s = useCms();
  const role = useRole();
  const [f, setF] = useState<"pending" | "verified" | "rejected" | "all">("pending");
  const [rejecting, setRejecting] = useState<KycCheck | null>(null);
  const [note, setNote] = useState("");
  const list = s.kyc.filter((k) => f === "all" || k.status === f).sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt));

  return (
    <div>
      <PageHeader title="Identity checks"
        subtitle={<>Purchases over {eur(s.settings.kycLimit)} open a short check in the app, through our verification partner. {canOpen(role, "settings") && <Link href="/settings/" className="font-medium text-tint">Change the limit</Link>}</>} />
      <div className="card overflow-hidden">
        <Tabs value={f} onChange={setF} tabs={[
          { value: "pending", label: "To review", count: s.kyc.filter((k) => k.status === "pending").length },
          { value: "verified", label: "Verified", count: s.kyc.filter((k) => k.status === "verified").length },
          { value: "rejected", label: "Not verified", count: s.kyc.filter((k) => k.status === "rejected").length },
          { value: "all", label: "All" },
        ]} />
        <ul className="divide-y divide-[var(--color-edge)]">
          <AnimatePresence initial={false}>
            {list.map((k) => {
              const m = s.members.find((x) => x.id === k.memberId)!;
              return (
                <motion.li key={k.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <HexAvatar name={m.name} plan={m.plan} size={36} />
                  <div className="min-w-[200px] flex-1">
                    <Link href={`/members/?id=${m.id}`} className="text-[14px] font-semibold hover:text-tint">{m.name}</Link>
                    <div className="text-[13px] text-ink-2">{k.reason}{k.amount ? ` · ${eur(k.amount)}` : ""} · started {ago(k.startedAt)} ago</div>
                    {k.note && <div className="mt-1 text-[13px] text-ink-2 italic">“{k.note}”</div>}
                  </div>
                  <span className="flex items-center gap-1 text-[12px] text-ink-3">{k.reference}<ExternalLink className="size-3" /></span>
                  <Status tone={KYC_STATUS[k.status].tone} pulse={k.status === "pending"}>{KYC_STATUS[k.status].label}</Status>
                  {k.status === "pending" && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="danger" icon={<X className="size-3.5" />} onClick={() => { setRejecting(k); setNote(""); }}>Not verified</Button>
                      <Button size="sm" variant="primary" icon={<Check className="size-3.5" />} onClick={() => s.decideKyc(k.id, "verified")}>Verify</Button>
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {!list.length && <p className="px-5 py-10 text-center text-[14px] text-ink-2">Nothing here.</p>}
      </div>
      <p className="mt-4 max-w-xl text-[13px] text-ink-2">When the backend is connected, the partner's result arrives automatically. The buttons here are for manual review.</p>

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Mark as not verified"
        footer={<><Button onClick={() => setRejecting(null)}>Cancel</Button><Button variant="danger" onClick={() => { if (rejecting) s.decideKyc(rejecting.id, "rejected", note || undefined); setRejecting(null); }}>Not verified</Button></>}>
        <Field label="Note for the team" hint="The member is asked to try again in the app."><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Passport photo unreadable" autoFocus /></Field>
      </Modal>
    </div>
  );
}
