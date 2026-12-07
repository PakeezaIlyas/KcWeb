"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell, BarChart3, Boxes, ClipboardList, ExternalLink, FolderTree, Image as ImageIcon, LayoutDashboard, LogOut, Menu,
  MessageSquareText, Package, Search, Settings, ShieldCheck, Ticket, UserCog, Users, X,
} from "lucide-react";
import clsx from "clsx";
import type { Role } from "@/db/schema";
import { can, type Permission } from "@/lib/permissions";
import { AdminToaster } from "./ui";

const NAV: { href: string; label: string; icon: typeof Bell; perm: Permission }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard" },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList, perm: "orders.view" },
  { href: "/admin/products", label: "Products", icon: Package, perm: "products.view" },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes, perm: "inventory.edit" },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, perm: "marketing.edit" },
  { href: "/admin/customers", label: "Customers", icon: Users, perm: "customers.view" },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket, perm: "marketing.edit" },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareText, perm: "marketing.edit" },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon, perm: "marketing.edit" },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, perm: "reports.view" },
  { href: "/admin/staff", label: "Staff & Roles", icon: UserCog, perm: "staff.manage" },
  { href: "/admin/settings", label: "Settings", icon: Settings, perm: "settings.edit" },
];

type Note = { id: number; type: string; title: string; body: string; link: string; read: boolean; createdAt: string };
type Hit = { type: string; label: string; sub: string; href: string };

function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    const t = setTimeout(() => fetch(`/api/admin/search?q=${encodeURIComponent(q)}`).then(r => r.json()).then(d => setHits(d.results || [])).catch(() => {}), 200);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div className="relative w-full max-w-md">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone" />
      <input value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search products, orders, customers..." aria-label="Search admin"
        className="h-10 w-full rounded-xl border border-black/10 bg-[#f6f3ee] pl-10 pr-3 text-sm outline-none transition focus:border-gold focus:bg-white" />
      {open && hits.length > 0 && (
        <div className="absolute inset-x-0 top-12 z-50 max-h-96 overflow-y-auto rounded-xl border border-black/10 bg-white p-1.5 shadow-lift">
          {hits.map((h, i) => (
            <button key={i} onMouseDown={() => { router.push(h.href); setQ(""); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-black/[0.04]">
              <span className="w-20 shrink-0 text-[10px] uppercase tracking-wide text-stone">{h.type}</span>
              <span className="flex-1 truncate">{h.label}</span><span className="shrink-0 text-xs text-stone">{h.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ unread: number; items: Note[] }>({ unread: 0, items: [] });
  const ref = useRef<HTMLDivElement>(null);
  const load = () => fetch("/api/admin/notifications").then(r => r.ok ? r.json() : null).then(d => d && setData(d)).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 30_000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const markAll = async () => { await fetch("/api/admin/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) }); load(); };
  const openNote = async (n: Note) => {
    setOpen(false);
    if (!n.read) await fetch("/api/admin/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: n.id }) });
    load();
    if (n.link) router.push(n.link);
  };
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} className="relative grid h-10 w-10 place-items-center rounded-xl hover:bg-black/5" aria-label="Notifications">
        <Bell size={19} strokeWidth={1.6} />
        {data.unread > 0 && <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">{data.unread > 99 ? "99+" : data.unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-12 z-50 w-[360px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              <button onClick={markAll} className="text-xs text-gold-dark hover:underline">Mark all read</button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {data.items.length === 0 && <p className="p-6 text-center text-sm text-stone">You are all caught up.</p>}
              {data.items.map(n => (
                <button key={n.id} onClick={() => openNote(n)} className={clsx("flex w-full gap-3 border-b border-black/5 px-4 py-3 text-left hover:bg-black/[0.03]", !n.read && "bg-gold/[0.06]")}>
                  <span className={clsx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : n.type === "cancel" || n.type === "stock" ? "bg-red-500" : "bg-gold")} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{n.title}</span><span className="block truncate text-xs text-stone">{n.body}</span>
                    <span className="text-[11px] text-stone/70">{new Date(n.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                </button>
              ))}
            </div>
            <Link href="/admin/notifications" onClick={() => setOpen(false)} className="block border-t border-black/5 py-3 text-center text-xs font-medium hover:bg-black/[0.03]">View all</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Shell({ user, children }: { user: { name: string; email: string; role: Role }; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  useEffect(() => setMobile(false), [path]);
  const logout = async () => { await fetch("/api/admin/auth/logout", { method: "POST" }); router.replace("/admin/login"); router.refresh(); };
  const items = NAV.filter(n => can(user.role, n.perm));
  const active = (href: string) => href === "/admin" ? path === "/admin" : path.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white">
      <Link href="/admin" className="flex items-center justify-center border-b border-white/10 py-5"><Image src="/images/karan-logo-sm.png" alt="Karan Collection" width={420} height={231} className="h-12 w-auto" /></Link>
      <nav className="flex-1 overflow-y-auto p-3">
        {items.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={clsx("relative mb-0.5 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition",
            active(href) ? "text-ink" : "text-white/65 hover:bg-white/5 hover:text-white")}>
            {active(href) && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl bg-gold" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <Icon size={17} strokeWidth={1.7} className="relative" /><span className="relative">{label}</span>
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white"><ExternalLink size={17} strokeWidth={1.7} />View store</Link>
      </div>
    </div>
  );

  return (
    <AdminToaster>
      <div className="lg:grid lg:grid-cols-[248px_1fr]">
        <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>
        <AnimatePresence>
          {mobile && (
            <>
              <motion.div className="fixed inset-0 z-[60] bg-black/40 lg:hidden" onClick={() => setMobile(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              <motion.aside className="fixed inset-y-0 left-0 z-[61] w-64 lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.35 }}>
                <button onClick={() => setMobile(false)} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/10" aria-label="Close menu"><X size={18} /></button>
                {sidebar}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
        <div className="min-w-0">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-black/[0.06] bg-white/85 px-4 backdrop-blur-xl md:px-8">
            <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-black/5 lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
            <GlobalSearch />
            <div className="ml-auto flex items-center gap-1">
              <Notifications />
              <Link href="/admin/account" className="flex items-center gap-3 rounded-xl px-2.5 py-1.5 hover:bg-black/5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gold text-xs font-semibold text-ink">{user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}</span>
                <span className="hidden text-left leading-tight md:block"><span className="block text-sm font-medium">{user.name}</span><span className="flex items-center gap-1 text-[11px] capitalize text-stone"><ShieldCheck size={11} />{user.role}</span></span>
              </Link>
              <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-xl text-stone hover:bg-black/5 hover:text-ink" aria-label="Sign out" title="Sign out"><LogOut size={18} /></button>
            </div>
          </header>
          <main className="mx-auto max-w-[1400px] p-4 md:p-8">{children}</main>
        </div>
      </div>
    </AdminToaster>
  );
}
