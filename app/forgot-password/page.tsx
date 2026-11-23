"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Please enter a valid email address.");
    setErr("");
    setState("sending");
    setTimeout(() => setState("sent"), 800);
  };

  return (
    <AuthLayout>
      <Link href="/login" className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>
      {state === "sent" ? (
        <div className="card p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-teal" />
          <h1 className="mt-3 text-xl font-semibold text-ink">Check your inbox</h1>
          <p className="mt-2 text-sm text-muted">
            If an account exists for <b className="text-ink">{email}</b>, a reset link has been sent.
          </p>
          <p className="mt-4 text-[11px] text-muted">Prototype: no email is actually sent.</p>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-semibold text-ink">Reset your password</h1>
          <p className="mt-1 text-sm text-muted">Enter your email and we&apos;ll send you a secure reset link.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{err}</p>}
            <button className="btn-primary w-full py-2.5" disabled={state === "sending"}>
              {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />} Send reset link
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
