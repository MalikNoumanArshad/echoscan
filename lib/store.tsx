"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AuditEntry, Notification, Patient, Review, Role, Scan, Session } from "./types";
import { seedAudit, seedNotifications, seedPatients, seedReviews, seedScans } from "./mock-data";

/**
 * PROTOTYPE STORE — stands in for the FastAPI + PostgreSQL backend.
 * Everything lives in the browser (localStorage). No real auth, DB or AI.
 */

interface Data {
  session: Session | null;
  scans: Scan[];
  patients: Patient[];
  reviews: Review[];
  notifications: Notification[];
  audit: AuditEntry[];
}

interface Toast {
  id: number;
  msg: string;
  tone: "success" | "error" | "info";
}

interface Store extends Data {
  ready: boolean;
  login: (s: Session) => void;
  logout: () => void;
  addScan: (s: Scan) => void;
  updateScan: (id: string, patch: Partial<Scan>) => void;
  addPatient: (p: Patient) => void;
  updatePatient: (id: string, patch: Partial<Patient>) => void;
  addReview: (r: Review) => void;
  notify: (n: Omit<Notification, "id" | "date" | "read">) => void;
  markAllRead: (role: Role) => void;
  log: (action: string, target: string) => void;
  resetDemo: () => void;
  toast: (msg: string, tone?: Toast["tone"]) => void;
  toasts: Toast[];
}

const KEY = "echoscan-demo-v3";
const seed = (): Data => ({
  session: null,
  scans: seedScans,
  patients: seedPatients,
  reviews: seedReviews,
  notifications: seedNotifications,
  audit: seedAudit,
});

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(seed);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData({ ...seed(), ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // Quota exceeded (large uploaded images) — drop image data and retry.
      try {
        const slim = { ...data, scans: data.scans.map((s) => ({ ...s, imageDataUrl: undefined })) };
        localStorage.setItem(KEY, JSON.stringify(slim));
      } catch {
        /* ignore */
      }
    }
  }, [data, ready]);

  const toast = useCallback((msg: string, tone: Toast["tone"] = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const log = useCallback((action: string, target: string) => {
    setData((d) =>
      d.session
        ? {
            ...d,
            audit: [
              { id: "A" + Date.now() + Math.random().toString(36).slice(2, 5), date: new Date().toISOString(), actor: d.session.name, role: d.session.role, action, target },
              ...d.audit,
            ],
          }
        : d,
    );
  }, []);

  const store = useMemo<Store>(
    () => ({
      ...data,
      ready,
      toasts,
      toast,
      log,
      login: (s) => setData((d) => ({ ...d, session: s })),
      logout: () => setData((d) => ({ ...d, session: null })),
      addScan: (s) => setData((d) => ({ ...d, scans: [s, ...d.scans] })),
      updateScan: (id, patch) => setData((d) => ({ ...d, scans: d.scans.map((s) => (s.id === id ? { ...s, ...patch } : s)) })),
      addPatient: (p) => setData((d) => ({ ...d, patients: [p, ...d.patients] })),
      updatePatient: (id, patch) => setData((d) => ({ ...d, patients: d.patients.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      addReview: (r) => setData((d) => ({ ...d, reviews: [r, ...d.reviews] })),
      notify: (n) =>
        setData((d) => ({
          ...d,
          notifications: [{ ...n, id: "N" + Date.now() + Math.random().toString(36).slice(2, 5), date: new Date().toISOString(), read: false }, ...d.notifications],
        })),
      markAllRead: (role) => setData((d) => ({ ...d, notifications: d.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)) })),
      resetDemo: () => setData((d) => ({ ...seed(), session: d.session })),
    }),
    [data, ready, toasts, toast, log],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

export const nextScanId = (scans: Scan[]) => {
  const max = scans.reduce((m, s) => Math.max(m, parseInt(s.id.replace(/\D/g, ""), 10) || 0), 1000);
  return "SC-" + (max + 1);
};
export const nextPatientId = (patients: Patient[]) => {
  const max = patients.reduce((m, p) => Math.max(m, parseInt(p.id.replace(/\D/g, ""), 10) || 0), 24000);
  return "ESP-" + (max + 1);
};

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const age = (dob: string) => Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000));
