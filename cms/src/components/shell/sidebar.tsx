"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { motion } from "motion/react";
import {
  Bell, Check, ChevronsUpDown, ClipboardList, ConciergeBell, CreditCard, Hexagon, LayoutGrid, LayoutTemplate,
  LogOut, MapPin, MessageCircle, Search, Settings, ShieldCheck, Users, UserCog, Watch, Eye,
} from "lucide-react";
import type { ComponentType } from "react";
import { useCms, useMe, useRole } from "@/lib/data/store";
import { canOpen, ROLE_INFO, ROLE_LABEL, type Area } from "@/lib/access";
import type { Role } from "@/lib/data/types";
import { Avatar, Count, Logo, cx } from "@/components/ui";

type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string }>; area: Area; count?: number };

function useNav(): { title?: string; items: NavItem[] }[] {
  const unread = useCms((s) => s.conversations.filter((c) => c.unread > 0).length);
  const fresh = useCms((s) => s.requests.filter((r) => r.status === "requested" && !r.assigneeId).length);
  const kyc = useCms((s) => s.kyc.filter((k) => k.status === "pending").length);
  return [
    { items: [
      { href: "/", label: "Overview", icon: LayoutGrid, area: "overview" },
      { href: "/inbox/", label: "Inbox", icon: MessageCircle, area: "inbox", count: unread },
      { href: "/requests/", label: "Requests", icon: ClipboardList, area: "requests", count: fresh },
      { href: "/members/", label: "Members", icon: Users, area: "members" },
      { href: "/orders/", label: "Orders", icon: CreditCard, area: "orders" },
      { href: "/verification/", label: "Identity checks", icon: ShieldCheck, area: "verification", count: kyc },
    ] },
    { title: "Catalog", items: [
      { href: "/products/", label: "Products", icon: Watch, area: "products" },
      { href: "/services/", label: "Services", icon: ConciergeBell, area: "services" },
      { href: "/cities/", label: "Cities", icon: MapPin, area: "cities" },
    ] },
    { title: "App", items: [
      { href: "/content/", label: "Home content", icon: LayoutTemplate, area: "content" },
      { href: "/notifications/", label: "Notifications", icon: Bell, area: "notifications" },
      { href: "/plans/", label: "Plans", icon: Hexagon, area: "plans" },
    ] },
    { title: "Workspace", items: [
      { href: "/team/", label: "Team", icon: UserCog, area: "team" },
      { href: "/settings/", label: "Settings", icon: Settings, area: "settings" },
    ] },
  ];
}

export function Sidebar({ onSearch }: { onSearch: () => void }) {
  const path = usePathname();
  const role = useRole();
  const groups = useNav();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.replace(/\/$/, "")));

  return (
    <aside className="sticky top-0 flex h-dvh w-[68px] shrink-0 flex-col shadow-[inset_-0.5px_0_0_var(--color-line)] lg:w-[244px]">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <Logo size={24} />
        <span className="hidden text-[15px] font-semibold tracking-[-0.02em] lg:block">Persimon</span>
        <span className="hidden text-[15px] font-normal text-ink-3 lg:block">CMS</span>
      </div>

      <button onClick={onSearch} className="mx-3 mb-3 flex h-9 items-center gap-2 rounded-full px-3 text-[13px] text-ink-3 shadow-[inset_0_0_0_1px_var(--color-line)] transition hover:text-ink-2 hover:shadow-[inset_0_0_0_1px_var(--color-line-strong)]">
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 text-left lg:block">Search</span>
        <kbd className="hidden font-sans text-[11px] lg:block">⌘K</kbd>
      </button>

      <nav className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((g, gi) => {
          const items = g.items.filter((i) => canOpen(role, i.area));
          if (!items.length) return null;
          return (
            <div key={gi} className={cx(gi > 0 && "mt-6")}>
              {g.title && <div className="mb-1 hidden px-3 text-[11px] font-semibold tracking-[0.06em] text-ink-3 uppercase lg:block">{g.title}</div>}
              {items.map((i) => {
                const on = active(i.href);
                return (
                  <Link key={i.href} href={i.href} title={i.label}
                    className={cx("relative flex h-9 items-center gap-3 rounded-[10px] px-3 text-[14px] transition-colors", on ? "font-semibold text-tint" : "text-ink hover:text-tint")}>
                    {on && <motion.span layoutId="nav-on" className="absolute inset-0 rounded-[10px] bg-tint-wash" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                    <i.icon className={cx("relative size-[18px] shrink-0", on ? "text-tint" : "text-ink-2")} />
                    <span className="relative hidden flex-1 truncate lg:block">{i.label}</span>
                    <span className="relative hidden lg:block"><Count n={i.count ?? 0} /></span>
                    {!!i.count && <span className="absolute top-1.5 left-7 size-2 rounded-full bg-tint lg:hidden" />}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
      <UserMenu />
    </aside>
  );
}

function UserMenu() {
  const me = useMe();
  const role = useRole();
  const viewing = useCms((s) => s.session?.viewAs);
  const viewAs = useCms((s) => s.viewAs);
  const signOut = useCms((s) => s.signOut);
  if (!me) return null;
  const roles: Role[] = ["admin", "concierge", "editor"];
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <button className="m-3 flex items-center gap-2.5 rounded-[12px] p-2 text-left transition hover:bg-tint-wash">
          <Avatar name={me.name} image={me.avatar} size={30} online={me.online} />
          <span className="hidden min-w-0 flex-1 lg:block">
            <span className="block truncate text-[13px] font-semibold">{me.name}</span>
            <span className="block truncate text-[12px] text-ink-2">{viewing ? <span className="text-tint">Viewing as {ROLE_LABEL[role]}</span> : ROLE_LABEL[role]}</span>
          </span>
          <ChevronsUpDown className="hidden size-4 text-ink-3 lg:block" />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content side="top" align="start" sideOffset={6}
          className="z-50 w-[280px] rounded-[14px] bg-white p-1.5 shadow-[var(--shadow-pop)] data-[state=open]:animate-[fade_.15s_ease-out]">
          {me.role === "admin" && (
            <>
              <div className="flex items-center gap-1.5 px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-ink-3 uppercase"><Eye className="size-3.5" />View the CMS as</div>
              {roles.map((r) => {
                const on = (viewing ?? me.role) === r;
                return (
                  <Menu.Item key={r} onSelect={() => viewAs(r === me.role ? null : r)}
                    className="flex cursor-pointer items-start gap-2 rounded-[9px] px-2.5 py-2 outline-none data-[highlighted]:bg-tint-wash">
                    <Check className={cx("mt-0.5 size-4 shrink-0 text-tint", !on && "invisible")} />
                    <span><span className="block text-[13px] font-medium">{ROLE_LABEL[r]}</span><span className="block text-[12px] text-ink-2">{ROLE_INFO[r]}</span></span>
                  </Menu.Item>
                );
              })}
              <Menu.Separator className="my-1 h-px bg-line" />
            </>
          )}
          <Menu.Item onSelect={signOut} className="flex cursor-pointer items-center gap-2 rounded-[9px] px-2.5 py-2 text-[13px] font-medium text-red outline-none data-[highlighted]:bg-red/5">
            <LogOut className="size-4" /> Sign out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
