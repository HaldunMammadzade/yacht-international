import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "YI Admin", statusBarStyle: "black-translucent" },
  title: { default: "Admin", template: "%s · Admin · Yacht International" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="admin-theme min-h-screen bg-midnight bg-[radial-gradient(60%_40%_at_50%_-10%,rgba(212,175,55,0.07),transparent)] font-sans text-slate-900 antialiased">{children}</div>;
}
