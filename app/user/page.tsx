"use client";

import Link from "next/link";
import { UploadCloud, FileStack, CheckCircle2, Clock, ArrowRight, History, Bell, ScanLine } from "lucide-react";
import { Card, Disclaimer, EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/ui";
import { ScanThumb } from "@/components/scan";
import { useStore, fmtDate } from "@/lib/store";
import { useMyScans } from "@/lib/hooks";

export default function UserDashboard() {
  const { session, notifications } = useStore();
  const mine = useMyScans();
  const completed = mine.filter((s) => ["Completed", "Awaiting Review", "Reviewed"].includes(s.status)).length;
  const pending = mine.filter((s) => ["Uploaded", "Processing"].includes(s.status)).length;
  const notes = notifications.filter((n) => n.role === "user").slice(0, 4);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${session?.name.split(" ")[0]} 👋`}
        subtitle="Upload an echocardiogram image and see an easy-to-understand AI summary."
        actions={
          <Link href="/user/upload" className="btn-teal">
            <UploadCloud className="h-4 w-4" /> Quick upload
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total uploaded scans" value={mine.length} icon={<FileStack className="h-5 w-5" />} href="/user/history" />
        <StatCard label="Completed analyses" value={completed} icon={<CheckCircle2 className="h-5 w-5" />} tone="teal" />
        <StatCard label="Pending analyses" value={pending} icon={<Clock className="h-5 w-5" />} tone="amber" />
        <StatCard label="Reviewed by doctor" value={mine.filter((s) => s.status === "Reviewed").length} icon={<ScanLine className="h-5 w-5" />} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          title="Recent scans"
          actions={
            <Link href="/user/history" className="inline-flex items-center gap-1 text-xs font-medium text-medblue">
              View history <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
          bodyClass="p-0"
        >
          {mine.length === 0 ? (
            <EmptyState icon={<UploadCloud className="h-6 w-6" />} title="No scans yet" body="Upload your first echo image to get started." action={<Link href="/user/upload" className="btn-primary">Upload scan</Link>} />
          ) : (
            <ul className="divide-y divide-line">
              {mine.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <Link href={s.status === "Processing" ? `/user/processing/${s.id}` : `/user/results/${s.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-surface2">
                    <ScanThumb scan={s} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{s.id}</p>
                      <p className="text-xs text-muted">
                        {s.view} · {s.phase} · {fmtDate(s.date)}
                      </p>
                    </div>
                    <StatusBadge status={s.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Quick actions">
            <div className="grid gap-2">
              <Link href="/user/upload" className="btn-primary justify-start">
                <UploadCloud className="h-4 w-4" /> Upload a new scan
              </Link>
              <Link href="/user/history" className="btn-ghost justify-start">
                <History className="h-4 w-4" /> Open scan history
              </Link>
            </div>
          </Card>
          <Card title={<span className="flex items-center gap-2"><Bell className="h-4 w-4" /> Notifications</span>}>
            <ul className="space-y-3">
              {notes.map((n) => (
                <li key={n.id}>
                  <Link href={n.href ?? "#"} className="block">
                    <p className="text-sm font-medium text-ink">{n.title}</p>
                    <p className="text-xs text-muted">{n.body}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <Disclaimer className="mt-6" />
    </>
  );
}
