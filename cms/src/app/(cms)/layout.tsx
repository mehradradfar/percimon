"use client";

import { useCallback, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/shell/sidebar";
import { CommandPalette } from "@/components/shell/command";
import { LiveDemo } from "@/components/shell/live-demo";
import { useHotkey } from "@/lib/hooks";
import { useRole } from "@/lib/data/store";
import { canOpen, type Area } from "@/lib/access";
import { Empty } from "@/components/ui";
import { Lock } from "lucide-react";

const AREA_BY_PATH: Record<string, Area> = {
  "": "overview", inbox: "inbox", requests: "requests", members: "members", orders: "orders", verification: "verification",
  products: "products", services: "services", cities: "cities", content: "content", notifications: "notifications",
  plans: "plans", team: "team", settings: "settings",
};

export default function CmsLayout({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState(false);
  const open = useCallback(() => setSearch(true), []);
  useHotkey("k", open);
  const role = useRole();
  const path = usePathname();
  const area = AREA_BY_PATH[path.split("/")[1] ?? ""] ?? "overview";
  const fullBleed = path.startsWith("/inbox");

  return (
    <div className="flex min-h-dvh">
      <Sidebar onSearch={open} />
      <main className={fullBleed ? "min-w-0 flex-1" : "min-w-0 flex-1 px-6 pt-10 pb-24 md:px-10 xl:px-14"}>
        {canOpen(role, area) ? (
          <div key={path} className={fullBleed ? "h-dvh" : "mx-auto max-w-[1180px]"}>{children}</div>
        ) : (
          <Empty icon={<Lock className="size-6" />} title="Not available for your role" text="Ask an admin if you need access to this part of the CMS." />
        )}
      </main>
      <CommandPalette open={search} onClose={() => setSearch(false)} />
      <LiveDemo />
    </div>
  );
}
