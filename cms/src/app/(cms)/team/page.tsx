"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useCms, useMe } from "@/lib/data/store";
import { Avatar, Button, Card, Field, Input, PageHeader, Select, Status } from "@/components/ui";
import { Confirm, Modal } from "@/components/ui/sheet";
import { ROLE_INFO, ROLE_LABEL } from "@/lib/access";
import type { Role, Staff } from "@/lib/data/types";

export default function Team() {
  const s = useCms();
  const me = useMe();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<Staff | null>(null);
  const load = (id: string) => s.conversations.filter((c) => c.assigneeId === id && c.status === "open").length;

  return (
    <div>
      <PageHeader title="Team" subtitle="Who can sign in to the CMS, and what they can do." actions={<Button variant="primary" icon={<UserPlus className="size-4" />} onClick={() => setInviting(true)}>Invite</Button>} />
      <Card title="People" description={`${s.staff.length} on the team`} flush className="mb-4">
        <ul className="divide-y divide-[var(--color-edge)]">
          {s.staff.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
              <Avatar name={x.name} image={x.avatar} size={40} online={x.online} />
              <div className="min-w-[180px] flex-1">
                <div className="text-[15px] font-medium">{x.name}{x.id === me?.id && <span className="ml-2 text-[12px] text-ink-3">You</span>}</div>
                <div className="text-[13px] text-ink-2">{x.title} · {x.email}</div>
              </div>
              {x.role === "concierge" && <span className="text-[13px] text-ink-2">{load(x.id)} open chats</span>}
              <Status tone={x.online ? "green" : "gray"}>{x.online ? "Online" : "Away"}</Status>
              <Select label="Role" value={x.role} onChange={(role: Role) => s.upsert("staff", { ...x, role }, `${x.name.split(" ")[0]} is now ${ROLE_LABEL[role]}`)} className="w-[140px]"
                options={(["admin", "concierge", "editor"] as Role[]).map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />
              <Button size="sm" variant="plain" disabled={x.id === me?.id} onClick={() => setRemoving(x)} className="text-red hover:bg-red/5">Remove</Button>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Roles" description="What each role can open in the CMS.">
        <dl className="grid gap-6 md:grid-cols-3">
          {(["admin", "concierge", "editor"] as Role[]).map((r) => (
            <div key={r}><dt className="text-[14px] font-semibold">{ROLE_LABEL[r]}</dt><dd className="mt-1 text-[13px] text-ink-2">{ROLE_INFO[r]}</dd></div>
          ))}
        </dl>
      </Card>
      <Invite open={inviting} onClose={() => setInviting(false)} />
      <Confirm open={!!removing} onClose={() => setRemoving(null)} onConfirm={() => removing && s.remove("staff", removing.id, `${removing.name} removed`)} title={`Remove ${removing?.name}?`} text="They can no longer sign in. Their conversations stay assigned until you move them." action="Remove" />
    </div>
  );
}

function Invite({ open, onClose }: { open: boolean; onClose: () => void }) {
  const upsert = useCms((s) => s.upsert);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("concierge");
  const [title, setTitle] = useState("");
  const send = () => { upsert("staff", { id: "st" + Date.now(), name: name.trim(), email: email.trim(), role, title: title || ROLE_LABEL[role], online: false }, `Invite sent to ${email}`); setName(""); setEmail(""); setTitle(""); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title="Invite to the team" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!name.trim() || !email.includes("@")} onClick={send}>Send invite</Button></>}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
          <Field label="Work email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@persimon.co" /></Field>
        </div>
        <Field label="Role" hint={ROLE_INFO[role]}><Select value={role} onChange={setRole} options={(["admin", "concierge", "editor"] as Role[]).map((r) => ({ value: r, label: ROLE_LABEL[r] }))} /></Field>
        <Field label="Title shown to members"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Concierge · Gold" /></Field>
      </div>
    </Modal>
  );
}
