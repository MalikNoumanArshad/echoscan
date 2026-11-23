"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CircleDashed, Info, Loader2, X, XCircle, MinusCircle, FlaskConical } from "lucide-react";
import type { ModuleStatus, ScanStatus } from "@/lib/types";
import { DISCLAIMER } from "@/lib/mock-data";
import { useStore } from "@/lib/store";

export function Logo({ size = 32, light = false, withText = true }: { size?: number; light?: boolean; withText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
        <defs>
          <linearGradient id="lg-es" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2878B8" />
            <stop offset="1" stopColor="#20A48A" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#lg-es)" />
        {/* scan sector */}
        <path d="M20 6 L33 28 A15 15 0 0 1 7 28 Z" fill="white" opacity=".16" />
        <path d="M20 6 L33 28 M20 6 L7 28" stroke="white" strokeOpacity=".45" strokeWidth="1" />
        {/* heart pulse */}
        <path d="M6 22 H13 L16 15 L20 29 L23 19 L25 22 H34" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {withText && (
        <span className={`font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`} style={{ fontSize: size * 0.56 }}>
          Echo<span className="text-teal">Scan</span>
        </span>
      )}
    </span>
  );
}

const statusStyles: Record<ScanStatus, string> = {
  Uploaded: "bg-slate-500/10 text-slate-600 border-slate-500/20",
  Processing: "bg-medblue/10 text-medblue border-medblue/25",
  Completed: "bg-teal/10 text-teal-600 border-teal/25",
  Failed: "bg-red-500/10 text-red-600 border-red-500/25",
  "Awaiting Review": "bg-amber-500/10 text-amber-700 border-amber-500/25",
  Reviewed: "bg-indigo-500/10 text-indigo-600 border-indigo-500/25",
};

export function StatusBadge({ status }: { status: ScanStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {status === "Processing" ? <Loader2 className="h-3 w-3 animate-spin" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {status}
    </span>
  );
}

export function ModuleBadge({ status }: { status: ModuleStatus }) {
  const map: Record<ModuleStatus, [string, string, React.ReactNode]> = {
    pending: ["Pending", "text-muted", <CircleDashed key="i" className="h-3.5 w-3.5" />],
    running: ["Running", "text-medblue", <Loader2 key="i" className="h-3.5 w-3.5 animate-spin" />],
    done: ["Completed", "text-teal", <CheckCircle2 key="i" className="h-3.5 w-3.5" />],
    failed: ["Failed", "text-red-500", <XCircle key="i" className="h-3.5 w-3.5" />],
    skipped: ["Skipped", "text-muted", <MinusCircle key="i" className="h-3.5 w-3.5" />],
  };
  const [label, cls, icon] = map[status];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${cls}`}>
      {icon}
      {label}
    </span>
  );
}

export function DemoTag({ children = "Demo data" }: { children?: React.ReactNode }) {
  return (
    <span className="demo-tag">
      <FlaskConical className="h-3 w-3" />
      {children}
    </span>
  );
}

export function Disclaimer({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <div className={`flex gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/[.07] ${compact ? "p-2.5 text-[11px]" : "p-3.5 text-xs"} leading-relaxed text-amber-800 ${className}`}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
      <p className="[.theme-dark_&]:text-amber-200">{DISCLAIMER}</p>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="h-page">{title}</h1>
        {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon, hint, tone = "blue", href }: { label: string; value: React.ReactNode; icon: React.ReactNode; hint?: React.ReactNode; tone?: "blue" | "teal" | "amber" | "navy" | "red"; href?: string }) {
  const tones = {
    blue: "bg-medblue/10 text-medblue",
    teal: "bg-teal/10 text-teal",
    amber: "bg-amber-500/10 text-amber-600",
    navy: "bg-navy/10 text-navy [.theme-dark_&]:bg-white/10 [.theme-dark_&]:text-white",
    red: "bg-red-500/10 text-red-500",
  };
  const body = (
    <div className="card flex items-start justify-between p-4 transition-shadow hover:shadow-md md:p-5">
      <div>
        <p className="text-xs font-medium text-muted">{label}</p>
        <p className="mt-1.5 text-2xl font-semibold text-ink">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
      <div className={`rounded-xl p-2.5 ${tones[tone]}`}>{icon}</div>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Card({ title, actions, children, className = "", bodyClass = "p-4 md:p-5" }: { title?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 md:px-5">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {actions}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function Modal({ open, onClose, title, children, footer, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className={`fade-in card max-h-[92vh] w-full overflow-y-auto rounded-b-none sm:rounded-2xl ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="font-semibold text-ink">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-surface2" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger = false, onConfirm, onCancel }: { open: boolean; title: string; message: React.ReactNode; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <button className="btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className={danger ? "btn-danger" : "btn-primary"} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="text-sm text-muted">{message}</div>
    </Modal>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 rounded-2xl bg-surface2 p-4 text-muted">{icon}</div>
      <p className="font-medium text-ink">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
      <Loader2 className="h-5 w-5 animate-spin" /> {label}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly T[] | T[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-surface2 p-1">
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${value === t ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink"}`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium text-ink">{value}</span>
    </div>
  );
}

export function NotAvailable({ reason }: { reason?: string }) {
  return (
    <span className="inline-flex items-center gap-1 font-normal text-muted" title={reason}>
      Not available
      {reason && <Info className="h-3.5 w-3.5" />}
    </span>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="no-print pointer-events-none fixed bottom-20 right-4 z-[60] flex flex-col gap-2 lg:bottom-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`fade-in pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${t.tone === "error" ? "bg-red-600" : t.tone === "info" ? "bg-navy" : "bg-teal-600"}`}
        >
          {t.tone === "error" ? <XCircle className="h-4 w-4" /> : t.tone === "info" ? <Info className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          {t.msg}
        </div>
      ))}
    </div>
  );
}
