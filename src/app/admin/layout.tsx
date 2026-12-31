import type { Metadata } from "next";
import { inter, khmer } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Aneakajun Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${khmer.variable}`}>
      <body className="min-h-dvh bg-canvas">{children}</body>
    </html>
  );
}
