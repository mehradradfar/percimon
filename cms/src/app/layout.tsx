import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { Gate } from "@/components/shell/gate";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: "Persimon CMS",
  description: "Manage the Persimon app: concierge inbox, requests, catalog, members and plans.",
  icons: { icon: asset("/icon.svg") },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Gate>{children}</Gate>
      </body>
    </html>
  );
}
