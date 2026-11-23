"use client";

import { useState } from "react";
import { ShieldCheck, KeyRound, UserCircle2, RotateCcw, Lock, Eye } from "lucide-react";
import { Card, ConfirmDialog, PageHeader, Disclaimer } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Profile() {
  const { session, login, toast, resetDemo, log } = useStore();
  const [name, setName] = useState(session?.name ?? "");
  const [email, setEmail] = useState(session?.email ?? "");
  const [prefs, setPrefs] = useState({ email: true, research: false });
  const [pw, setPw] = useState({ cur: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [confirm, setConfirm] = useState(false);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    login({ ...session, name, email });
    log("Updated profile", session.email);
    toast("Profile saved");
  };
  const changePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw.cur) return setPwErr("Enter your current password.");
    if (pw.next.length < 8) return setPwErr("New password must be at least 8 characters.");
    if (pw.next !== pw.confirm) return setPwErr("Passwords do not match.");
    setPwErr("");
    setPw({ cur: "", next: "", confirm: "" });
    toast("Password updated (demo)");
  };

  return (
    <>
      <PageHeader title="Profile & settings" subtitle="Manage your account, password and privacy." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={<span className="flex items-center gap-2"><UserCircle2 className="h-4 w-4" /> Basic details</span>}>
          <form onSubmit={saveProfile} className="space-y-4">
            <div><label className="label">Full name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label className="label">Account type</label><input className="input" value="Normal User" disabled /></div>
            <button className="btn-primary">Save changes</button>
          </form>
        </Card>

        <Card title={<span className="flex items-center gap-2"><KeyRound className="h-4 w-4" /> Password</span>}>
          <form onSubmit={changePw} className="space-y-4">
            <div><label className="label">Current password</label><input className="input" type="password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">New password</label><input className="input" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></div>
              <div><label className="label">Confirm</label><input className="input" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></div>
            </div>
            {pwErr && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">{pwErr}</p>}
            <button className="btn-primary">Update password</button>
          </form>
        </Card>

        <Card title={<span className="flex items-center gap-2"><Lock className="h-4 w-4" /> Account settings</span>}>
          <label className="flex items-center justify-between py-2 text-sm">
            <span>Email me when an analysis is complete</span>
            <input type="checkbox" checked={prefs.email} onChange={(e) => { setPrefs({ ...prefs, email: e.target.checked }); toast("Preference saved"); }} />
          </label>
          <label className="flex items-center justify-between py-2 text-sm">
            <span>Allow anonymised use of my scans for research</span>
            <input type="checkbox" checked={prefs.research} onChange={(e) => { setPrefs({ ...prefs, research: e.target.checked }); toast("Consent preference saved"); }} />
          </label>
          <div className="mt-4 border-t border-line pt-4">
            <p className="text-sm font-medium">Prototype data</p>
            <p className="text-xs text-muted">Restore all fictional demo records to their original state.</p>
            <button className="btn-ghost mt-3" onClick={() => setConfirm(true)}><RotateCcw className="h-4 w-4" /> Reset demo data</button>
          </div>
        </Card>

        <Card title={<span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Privacy information</span>}>
          <ul className="space-y-3 text-sm text-ink">
            <li className="flex gap-2"><Eye className="h-4 w-4 shrink-0 text-teal" /> Only you and your assigned doctor can view your scans and results.</li>
            <li className="flex gap-2"><Lock className="h-4 w-4 shrink-0 text-teal" /> Images are stored encrypted in secure storage (planned — this prototype keeps data in your browser only).</li>
            <li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-teal" /> Every access to your record is written to an audit log.</li>
            <li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-teal" /> Technical logs never contain your name or identifiers.</li>
          </ul>
          <Disclaimer compact className="mt-4" />
        </Card>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Reset demo data?"
        message="All scans, patients and reviews will be restored to the original fictional sample. Your session stays signed in."
        confirmLabel="Reset"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={() => { resetDemo(); setConfirm(false); toast("Demo data reset"); }}
      />
    </>
  );
}
