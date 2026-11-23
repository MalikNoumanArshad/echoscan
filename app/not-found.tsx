import Link from "next/link";
import { Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="theme-light flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas p-6 text-center">
      <Logo size={40} />
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <p className="text-sm text-muted">The page you&apos;re looking for doesn&apos;t exist in this prototype.</p>
      <Link href="/" className="btn-primary">Back to home</Link>
    </div>
  );
}
