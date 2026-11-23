import Link from "next/link";
import { Logo } from "./ui";
import EchoImage from "./EchoImage";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-light grid min-h-screen bg-canvas lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: "radial-gradient(600px 300px at 80% 10%, #2878B8 0%, transparent 60%), radial-gradient(500px 300px at 0% 100%, #20A48A 0%, transparent 60%)" }} />
        <Link href="/" className="relative">
          <Logo light size={34} />
        </Link>
        <div className="relative mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            <EchoImage seed={17} mode="overlay" />
          </div>
          <p className="mt-6 text-2xl font-semibold">Intelligent Imaging. Clearer Insights.</p>
          <p className="mt-2 text-sm text-slate-300">AI-assisted echocardiography analysis for education and research.</p>
        </div>
        <p className="relative text-xs text-slate-400">Prototype · fictional data · not for clinical use</p>
      </div>
      <div className="flex items-center justify-center p-4 md:p-10">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 block lg:hidden">
            <Logo size={32} />
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
