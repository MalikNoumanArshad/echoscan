"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, LayoutDashboard, Upload, History, User, Users, ScanLine, ClipboardCheck, FileText, ShieldCheck, Database,
  Microscope, Tags, Layers, BarChart3, FlaskConical, Boxes, Settings2, ScrollText, Menu, X, LogOut, Search, ChevronDown, MoreHorizontal, Lock,
} from "lucide-react";
import { Logo, Toasts } from "./ui";
import InstallApp from "./InstallApp";
import { useStore, fmtDateTime } from "@/lib/store";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";
import type { Role } from "@/lib/types";

type NavItem = { href: string; label: string; icon: React.ElementType };

export const NAV: Record<Role, NavItem[]> = {
  user: [
    { href: "/user", label: "Dashboard", icon: LayoutDashboard },
    { href: "/user/upload", label: "Upload Scan", icon: Upload },
    { href: "/user/history", label: "My Scans", icon: History },
    { href: "/user/profile", label: "Profile", icon: User },
  ],
  doctor: [
    { href: "/doctor", label: "Dashboard", icon: LayoutDashboard },
    { href: "/doctor/patients", label: "Patients", icon: Users },
    { href: "/doctor/scans", label: "Scans", icon: ScanLine },
    { href: "/doctor/reviews", label: "Review Queue", icon: ClipboardCheck },
    { href: "/doctor/reports", label: "Reports", icon: FileText },
    { href: "/doctor/audit", label: "Audit Log", icon: ShieldCheck },
  ],
  research: [
    { href: "/research", label: "Dashboard", icon: LayoutDashboard },
    { href: "/research/datasets", label: "Dataset Explorer", icon: Database },
    { href: "/research/inspector", label: "Image Inspector", icon: Microscope },
    { href: "/research/classification", label: "Classification", icon: Tags },
    { href: "/research/segmentation", label: "Segmentation", icon: Layers },
    { href: "/research/performance", label: "Model Performance", icon: BarChart3 },
    { href: "/research/experiments", label: "Experiments", icon: FlaskConical },
    { href: "/research/registry", label: "Model Registry", icon: Boxes },
    { href: "/research/pipeline", label: "Pipeline Config", icon: Settings2 },
    { href: "/research/logs", label: "Technical Logs", icon: ScrollText },
  ],
};

const ROLE_LABEL: Record<Role, string> = { user: "User Portal", doctor: "Doctor Portal", research: "ML Research Portal" };

function isActive(pathname: string, href: string, root: string) {
  return href === root ? pathname === root : pathname === href || pathname.startsWith(href + "/");
}

export default function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const { session, ready, login, logout, notifications, markAllRead } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const dark = role === "research";
  const items = NAV[role];
  const root = items[0].href;
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setBell(false);
        setMenu(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  if (!ready) return <div className={`min-h-screen ${dark ? "theme-dark" : "theme-light"} bg-canvas`} />;

  // Role-based access control (prototype: client-side only)
  if (!session || session.role !== role) {
    return (
      <div className={`${dark ? "theme-dark" : "theme-light"} flex min-h-screen items-center justify-center bg-canvas p-4`}>
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 w-fit rounded-2xl bg-red-500/10 p-4 text-red-500">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="text-lg font-semibold text-ink">Access restricted</h1>
          <p className="mt-2 text-sm text-muted">
            {session ? `Your role (${ROLE_LABEL[session.role]}) does not have permission to view the ${ROLE_LABEL[role]}.` : `Please sign in to access the ${ROLE_LABEL[role]}.`}
            <br />
            In production, privileged roles are assigned by an administrator.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button className="btn-primary" onClick={() => login(DEMO_ACCOUNTS[role])}>
              Demo: sign in as {DEMO_ACCOUNTS[role].name}
            </button>
            <Link className="btn-ghost" href="/login">
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mine = notifications.filter((n) => n.role === role);
  const unread = mine.filter((n) => !n.read).length;
  const current = items.find((i) => isActive(pathname, i.href, root));

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = encodeURIComponent(q.trim());
    if (role === "doctor") router.push(`/doctor/patients?q=${term}`);
    else if (role === "user") router.push(`/user/history?q=${term}`);
    else router.push(`/research/logs?q=${term}`);
  };

  const SideNav = (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {items.map((it) => {
        const active = isActive(pathname, it.href, root);
        const Icon = it.icon;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className={`h-4.5 w-4.5 h-[18px] w-[18px] ${active ? "text-teal" : ""}`} />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );

  const SideFooter = (
    <div className="border-t border-white/10 p-4 text-[11px] leading-relaxed text-slate-400">
      <p className="font-semibold text-slate-300">Prototype build</p>
      Mock data · simulated AI · no backend connected.
    </div>
  );

  const mobileMain = items.slice(0, 4);

  return (
    <div className={`${dark ? "theme-dark" : "theme-light"} min-h-screen bg-canvas text-ink`}>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy lg:flex" style={dark ? { background: "#0A1420", borderRight: "1px solid #1c2c40" } : undefined}>
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Link href={root}>
            <Logo light size={30} />
          </Link>
        </div>
        <p className="px-6 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{ROLE_LABEL[role]}</p>
        {SideNav}
        {SideFooter}
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="fade-in absolute inset-y-0 left-0 flex w-72 flex-col bg-navy">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <Logo light size={28} />
              <button onClick={() => setDrawer(false)} className="text-slate-300" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="px-6 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{ROLE_LABEL[role]}</p>
            {SideNav}
            {SideFooter}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur md:px-6">
          <button className="rounded-lg p-2 text-muted hover:bg-surface2 lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="lg:hidden">
            <Logo size={26} withText={false} />
          </div>
          <p className="hidden text-sm font-medium text-muted md:block lg:hidden">{current?.label}</p>
          <form onSubmit={onSearch} className="ml-auto hidden max-w-sm flex-1 md:block lg:ml-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="input pl-9"
                placeholder={role === "doctor" ? "Search patients by name or ID…" : role === "user" ? "Search my scans…" : "Search logs…"}
              />
            </div>
          </form>
          <div ref={popRef} className="ml-auto flex items-center gap-1">
            <InstallApp variant="icon" />
            <div className="relative">
              <button
                className="relative rounded-xl p-2 text-muted hover:bg-surface2"
                onClick={() => {
                  setBell((b) => !b);
                  setMenu(false);
                }}
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
              </button>
              {bell && (
                <div className="fade-in card absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <p className="text-sm font-semibold">Notifications</p>
                    <button className="text-xs font-medium text-medblue" onClick={() => markAllRead(role)}>
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {mine.length === 0 && <p className="p-6 text-center text-sm text-muted">No notifications</p>}
                    {mine.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href ?? "#"}
                        onClick={() => setBell(false)}
                        className={`block border-b border-line px-4 py-3 last:border-0 hover:bg-surface2 ${n.read ? "" : "bg-medblue/5"}`}
                      >
                        <div className="flex items-start gap-2">
                          {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-medblue" />}
                          <div>
                            <p className="text-sm font-medium text-ink">{n.title}</p>
                            <p className="text-xs text-muted">{n.body}</p>
                            <p className="mt-1 text-[10px] text-muted">{fmtDateTime(n.date)}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="relative">
              <button
                className="flex items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-surface2"
                onClick={() => {
                  setMenu((m) => !m);
                  setBell(false);
                }}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-medblue to-teal text-xs font-bold text-white">
                  {session.name.replace("Dr. ", "").split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-sm font-medium leading-tight text-ink">{session.name}</span>
                  <span className="block text-[11px] leading-tight text-muted">{ROLE_LABEL[role]}</span>
                </span>
                <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
              </button>
              {menu && (
                <div className="fade-in card absolute right-0 mt-2 w-60 overflow-hidden py-1">
                  <div className="border-b border-line px-4 py-3">
                    <p className="text-sm font-medium">{session.name}</p>
                    <p className="truncate text-xs text-muted">{session.email}</p>
                  </div>
                  {role === "user" && (
                    <Link href="/user/profile" className="block px-4 py-2 text-sm hover:bg-surface2" onClick={() => setMenu(false)}>
                      Profile & settings
                    </Link>
                  )}
                  <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Demo: switch role</p>
                  {(["user", "doctor", "research"] as Role[]).map((r) => (
                    <button
                      key={r}
                      className={`block w-full px-4 py-2 text-left text-sm hover:bg-surface2 ${r === role ? "font-semibold text-medblue" : ""}`}
                      onClick={() => {
                        login(DEMO_ACCOUNTS[r]);
                        setMenu(false);
                        router.push(NAV[r][0].href);
                      }}
                    >
                      {ROLE_LABEL[r]}
                    </button>
                  ))}
                  <button
                    className="mt-1 flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-left text-sm text-red-500 hover:bg-surface2"
                    onClick={() => {
                      logout();
                      router.push("/login");
                    }}
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className={`fade-in mx-auto p-4 pb-24 md:p-6 lg:pb-8 ${pathname.includes("/viewer/") ? "bg-imaging" : "max-w-[1500px]"}`} key={pathname}>
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {mobileMain.map((it) => {
          const Icon = it.icon;
          const active = isActive(pathname, it.href, root);
          return (
            <Link key={it.href} href={it.href} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${active ? "text-medblue" : "text-muted"}`}>
              <Icon className="h-5 w-5" />
              <span className="max-w-full truncate px-1">{it.label}</span>
            </Link>
          );
        })}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-muted">
          <MoreHorizontal className="h-5 w-5" />
          More
        </button>
      </nav>
      <Toasts />
    </div>
  );
}
