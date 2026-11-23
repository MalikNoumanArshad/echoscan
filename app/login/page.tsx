"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Stethoscope, BrainCircuit, Loader2, Eye, EyeOff } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import InstallApp from "@/components/InstallApp";
import { useStore } from "@/lib/store";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";
import type { Role } from "@/lib/types";

const ROLES: { role: Role; label: string; icon: React.ElementType; desc: string; href: string }[] = [
  { role: "user", label: "Normal User", icon: User, desc: "Upload & view results", href: "/user" },
  { role: "doctor", label: "Doctor", icon: Stethoscope, desc: "Patients & clinical review", href: "/doctor" },
  { role: "research", label: "ML Researcher", icon: BrainCircuit, desc: "Datasets, models, metrics", href: "/research" },
];

export default function LoginPage() {
  const { login } = useStore();
  const router = useRouter();
  const [role, setRole] = useState<Role>("user");
  const [email, setEmail] = useState(DEMO_ACCOUNTS.user.email);
  const [password, setPassword] = useState("demo1234");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pick = (r: Role) => {
    setRole(r);
    setEmail(DEMO_ACCOUNTS[r].email);
    setError("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    setTimeout(() => {
      const acc = DEMO_ACCOUNTS[role];
      login({ ...acc, email });
      router.push(ROLES.find((r) => r.role === role)!.href);
    }, 600);
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-ink">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Sign in to your EchoScan workspace.</p>

      <div className="mt-6">
        <p className="label">Demo: choose a role to preview</p>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button
              type="button"
              key={r.role}
              onClick={() => pick(r.role)}
              className={`rounded-xl border p-3 text-left transition-colors ${role === r.role ? "border-medblue bg-medblue/5 ring-2 ring-medblue/20" : "border-line bg-surface hover:bg-surface2"}`}
            >
              <r.icon className={`h-5 w-5 ${role === r.role ? "text-medblue" : "text-muted"}`} />
              <p className="mt-2 text-xs font-semibold text-ink">{r.label}</p>
              <p className="hidden text-[10px] text-muted sm:block">{r.desc}</p>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted">In production, Doctor and Researcher roles are granted by an administrator — not self-selected.</p>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label">Password</label>
            <Link href="/forgot-password" className="mb-1 text-xs font-medium text-medblue">Forgot password?</Link>
          </div>
          <div className="relative">
            <input className="input pr-10" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Toggle password">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full py-2.5" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in as {ROLES.find((r) => r.role === role)!.label}
        </button>
      </form>
      <div className="mt-4 flex justify-center"><InstallApp /></div>
      <p className="mt-6 text-center text-sm text-muted">
        New to EchoScan? <Link href="/register" className="font-medium text-medblue">Create an account</Link>
      </p>
      <p className="mt-4 rounded-lg bg-surface2 p-3 text-center text-[11px] text-muted">Prototype authentication — any valid-looking credentials are accepted. No real accounts exist.</p>
    </AuthLayout>
  );
}
