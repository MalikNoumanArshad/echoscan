"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Info } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useStore } from "@/lib/store";

export default function RegisterPage() {
  const { login, toast } = useStore();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "", agree: false });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Please enter a valid email address.");
    if (f.password.length < 8) return setErr("Password must be at least 8 characters.");
    if (f.password !== f.confirm) return setErr("Passwords do not match.");
    if (!f.agree) return setErr("Please accept the terms and research disclaimer.");
    setLoading(true);
    setTimeout(() => {
      login({ name: f.name.trim(), email: f.email, role: "user" });
      toast("Account created (demo)");
      router.push("/user");
    }, 700);
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-ink">Create your account</h1>
      <p className="mt-1 text-sm text-muted">Self-registration creates a Normal User account.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label">Full name</label>
          <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Javeria" />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="javeria@example.com" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input className="input" type="password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
          </div>
        </div>
        <div className="flex gap-2 rounded-xl border border-medblue/20 bg-medblue/5 p-3 text-xs text-ink">
          <Info className="h-4 w-4 shrink-0 text-medblue" />
          Doctor and ML Researcher access is assigned by an authorised administrator after verification.
        </div>
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" className="mt-1" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} />
          I understand EchoScan is an experimental educational/research tool and not a medical diagnosis.
        </label>
        {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{err}</p>}
        <button className="btn-primary w-full py-2.5" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create account
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-medium text-medblue">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
