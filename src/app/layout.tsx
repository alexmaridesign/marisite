import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DevNotice } from "@/components/dev-notice/DevNotice";
import { SiteHeader } from "@/components/site-header/SiteHeader";
import { fontVariables } from "@/lib/fonts";
import { SITE_URL } from "@/lib/metadata";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico?v=20260916-01", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon.svg?v=20260916-01", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=20260916-01", sizes: "180x180" }],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={fontVariables} suppressHydrationWarning>
      <body>
        <SiteHeader />
        {children}
        <DevNotice />
      </body>
    </html>
  );
}
