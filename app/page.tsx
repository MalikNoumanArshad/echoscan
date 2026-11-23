"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, User, Stethoscope, BrainCircuit, Upload, FileCheck2, Wand2, Gauge, Tags, Layers, Ruler, Database, MonitorSmartphone, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Logo, Disclaimer } from "@/components/ui";
import InstallApp from "@/components/InstallApp";
import EchoImage from "@/components/EchoImage";
import { useStore } from "@/lib/store";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";
import type { Role } from "@/lib/types";

const PIPELINE = [
  { icon: Upload, t: "Image upload" },
  { icon: FileCheck2, t: "File validation" },
  { icon: Wand2, t: "Preprocessing" },
  { icon: Gauge, t: "Quality check" },
  { icon: Tags, t: "Classification" },
  { icon: Layers, t: "LV segmentation" },
  { icon: Ruler, t: "Measurements" },
  { icon: Database, t: "Result storage" },
  { icon: MonitorSmartphone, t: "Role-specific view" },
];

export default function Landing() {
  const { login } = useStore();
  const router = useRouter();
  const demo = (r: Role, href: string) => {
    login(DEMO_ACCOUNTS[r]);
    router.push(href);
  };

  const portals = [
    { role: "user" as Role, href: "/user", icon: User, title: "Normal User", color: "from-medblue to-sky-500", desc: "Upload echo images, follow analysis progress and read plain-language results with doctor review status.", points: ["Drag & drop or camera upload", "Simple, friendly results", "Scan history & reports"] },
    { role: "doctor" as Role, href: "/doctor", icon: Stethoscope, title: "Doctor", color: "from-teal to-emerald-500", desc: "Manage patients, inspect scans in a dark imaging workspace, review AI output and sign off reports.", points: ["Patient management & consent", "Imaging viewer with overlays", "Review notes & PDF reports"] },
    { role: "research" as Role, href: "/research", icon: BrainCircuit, title: "ML Researcher", color: "from-indigo-500 to-medblue", desc: "Explore datasets, inspect predictions vs ground truth, compare experiments and configure the pipeline.", points: ["CAMUS dataset explorer", "Dice / IoU / confusion matrix", "Model registry & pipeline config"] },
  ];

  return (
    <div className="theme-light min-h-screen bg-canvas">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <Logo size={32} />
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
            <a href="#portals" className="hover:text-ink">Portals</a>
            <a href="#pipeline" className="hover:text-ink">AI Pipeline</a>
            <a href="#trust" className="hover:text-ink">Privacy & Safety</a>
          </nav>
          <div className="flex items-center gap-2">
            <InstallApp variant="icon" className="sm:hidden" />
            <InstallApp className="hidden sm:inline-flex" />
            <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
            <Link href="/login" className="btn-primary">Try the demo</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: "radial-gradient(800px 400px at 80% 20%, #2878B8 0%, transparent 60%), radial-gradient(600px 300px at 10% 90%, #20A48A 0%, transparent 60%)" }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-teal-100">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" /> Research prototype · CAMUS apical 4CH
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              Intelligent Imaging.
              <br />
              <span className="bg-gradient-to-r from-sky-300 to-teal bg-clip-text text-transparent">Clearer Insights.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg">
              EchoScan is a computer-vision platform for AI-assisted echocardiography analysis — left-ventricle segmentation and image classification — with three role-specific experiences on one shared pipeline.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="btn bg-teal px-5 py-3 text-white hover:bg-teal-600">
                Launch demo <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#portals" className="btn border border-white/20 px-5 py-3 text-white hover:bg-white/10">Explore portals</a>
              <InstallApp variant="hero" />
            </div>
            <p className="mt-6 text-xs text-slate-400">Educational & research use only. Not a clinically validated diagnostic tool.</p>
          </div>

          {/* Product mock */}
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-imaging shadow-2xl">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-3 text-xs text-slate-400">EchoScan Viewer — SC-1041 · 4CH · ED</span>
              </div>
              <div className="grid grid-cols-5">
                <div className="col-span-5 aspect-[4/3.4] sm:col-span-3">
                  <EchoImage seed={5} mode="overlay" layers={{ endo: true, myo: true, la: true }} />
                </div>
                <div className="col-span-2 hidden space-y-3 border-l border-white/10 p-4 text-xs sm:block">
                  <p className="font-semibold text-slate-200">AI Analysis</p>
                  <div className="rounded-lg bg-white/5 p-3">
                    <p className="text-slate-400">Predicted class</p>
                    <p className="mt-0.5 font-semibold text-amber-300">Borderline</p>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-full w-[64%] rounded-full bg-amber-400" /></div>
                    <p className="mt-1 text-slate-400">Confidence 64%</p>
                  </div>
                  <div className="rounded-lg bg-white/5 p-3 text-slate-300">
                    <p className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-teal" /> LV endocardium</p>
                    <p className="mt-1 flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-medblue" /> LV myocardium</p>
                    <p className="mt-1 flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-amber-500" /> Left atrium</p>
                  </div>
                  <p className="text-[10px] leading-snug text-slate-500">Illustrative sample · demo output</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portals */}
      <section id="portals" className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-medblue">One platform · Three experiences</p>
          <h2 className="mt-2 text-3xl font-semibold text-ink">Built for every role in the imaging workflow</h2>
          <p className="mt-3 text-muted">Shared authentication, data model and AI pipeline — with dashboards, permissions and information density tailored to each user.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {portals.map((p) => (
            <div key={p.role} className="card group flex flex-col p-6 transition-shadow hover:shadow-lg">
              <div className={`w-fit rounded-xl bg-gradient-to-br ${p.color} p-3 text-white`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink">{p.title} Portal</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.desc}</p>
              <ul className="mt-4 space-y-2 text-sm text-ink">
                {p.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-teal" /> {pt}</li>
                ))}
              </ul>
              <button onClick={() => demo(p.role, p.href)} className="btn-ghost mt-6 w-full group-hover:border-medblue group-hover:text-medblue">
                Open demo <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Pipeline */}
      <section id="pipeline" className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-teal">Shared AI processing architecture</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">A modular, transparent pipeline</h2>
            <p className="mt-3 text-muted">Classification and segmentation run as independent modules — a failed segmentation never invalidates a successful classification. Each stage reports its own status.</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
            {PIPELINE.map((s, i) => (
              <div key={s.t} className="relative rounded-2xl border border-line bg-canvas p-4 text-center">
                <span className="absolute left-3 top-2 text-[10px] font-semibold text-muted">{i + 1}</span>
                <s.icon className="mx-auto h-6 w-6 text-medblue" />
                <p className="mt-2 text-xs font-medium text-ink">{s.t}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Future-ready", "Configurable labels and modalities — CAMUS 2CH, thyroid ultrasound and 3D CT/MRI are on the roadmap."],
              ["Planned stack", "Next.js + TypeScript frontend; Python FastAPI, PyTorch and PostgreSQL backend (not connected in this prototype)."],
              ["Installable PWA", "Responsive across desktop, tablet and mobile with an app manifest and offline fallback."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-line p-5">
                <p className="font-semibold text-ink">{t}</p>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section id="trust" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <ShieldCheck className="h-10 w-10 text-teal" />
            <h2 className="mt-3 text-3xl font-semibold text-ink">Privacy, safety & trust by design</h2>
            <ul className="mt-5 grid gap-2 text-sm text-ink sm:grid-cols-2">
              {["Role-based access control", "Patient-level permissions", "Consent status tracking", "Audit logs", "AI output separated from doctor notes", "No patient identifiers in technical logs"].map((x) => (
                <li key={x} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-teal" /> {x}</li>
              ))}
            </ul>
          </div>
          <Disclaimer />
        </div>
      </section>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted md:flex-row md:px-6">
          <Logo size={24} />
          <p>© 2026 EchoScan · Final Year Project prototype · All patient data shown is fictional.</p>
        </div>
      </footer>
    </div>
  );
}
