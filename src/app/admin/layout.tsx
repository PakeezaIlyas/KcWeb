import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Karan Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f6f3ee] font-sans text-ink">{children}</div>;
}
