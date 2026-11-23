"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil, UploadCloud, Lock, FileText, AlertTriangle, ShieldAlert } from "lucide-react";
import { Card, EmptyState, InfoRow, PageHeader, StatusBadge, Tabs } from "@/components/ui";
import { DoctorReviews, ScanThumb, labelTone } from "@/components/scan";
import PatientForm, { ConsentBadge } from "@/components/PatientForm";
import { useStore, age, fmtDate } from "@/lib/store";

const TABS = ["Scans", "Analysis results", "Reports", "Review history"] as const;

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>();
  const { patients, scans, reviews, session, updatePatient, toast, log } = useStore();
  const p = patients.find((x) => x.id === id);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Scans");
  const [edit, setEdit] = useState(false);

  useEffect(() => {
    if (p) log("Viewed patient record", p.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id]);

  if (!p) return <EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Patient not found" action={<Link href="/doctor/patients" className="btn-primary">All patients</Link>} />;

  const assigned = p.assignedDoctor === session?.name;
  const pScans = scans.filter((s) => s.patientId === p.id);
  const pReviews = reviews.filter((r) => pScans.some((s) => s.id === r.scanId));
  const analysed = pScans.filter((s) => s.classification?.status === "done");

  return (
    <>
      <Link href="/doctor/patients" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Patients</Link>
      <PageHeader
        title={p.name}
        subtitle={<span className="flex flex-wrap items-center gap-2"><span className="font-mono">{p.id}</span> · {age(p.dob)} y · {p.sex} <ConsentBadge consent={p.consent} /></span>}
        actions={
          <>
            <button className="btn-ghost" onClick={() => setEdit(true)}><Pencil className="h-4 w-4" /> Edit</button>
            {p.consent === "Withdrawn" ? (
              <button className="btn-primary" disabled title="Consent withdrawn"><UploadCloud className="h-4 w-4" /> Upload scan</button>
            ) : (
              <Link href={`/doctor/patients/${p.id}/upload`} className="btn-primary"><UploadCloud className="h-4 w-4" /> Upload scan</Link>
            )}
          </>
        }
      />

      {p.consent !== "Granted" && (
        <div className="mb-6 flex gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          {p.consent === "Withdrawn" ? "Consent withdrawn — new uploads and AI processing are blocked for this patient." : "Consent pending — obtain signed consent before using scans for research."}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card title="Demographics">
            <div className="divide-y divide-line">
              <InfoRow label="Patient ID" value={<span className="font-mono">{p.id}</span>} />
              <InfoRow label="Date of birth" value={p.dob} />
              <InfoRow label="Sex" value={p.sex} />
              <InfoRow label="Phone" value={p.phone || "—"} />
              <InfoRow label="Assigned doctor" value={p.assignedDoctor} />
              <InfoRow label="Registered" value={fmtDate(p.createdAt)} />
            </div>
          </Card>
          <Card title="Medical history & notes">
            {assigned ? (
              <>
                <p className="text-xs font-medium text-muted">History</p>
                <p className="mt-1 text-sm text-ink">{p.history || "—"}</p>
                <p className="mt-3 text-xs font-medium text-muted">Notes</p>
                <p className="mt-1 text-sm text-ink">{p.notes || "—"}</p>
              </>
            ) : (
              <div className="flex gap-2 text-sm text-muted"><Lock className="h-4 w-4 shrink-0" /> Restricted — only the assigned doctor ({p.assignedDoctor}) can view medical history.</div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <div className="mb-4 overflow-x-auto"><Tabs tabs={TABS} value={tab} onChange={setTab} /></div>
          {tab === "Scans" && (
            <Card bodyClass="p-0">
              {pScans.length === 0 ? (
                <EmptyState icon={<UploadCloud className="h-6 w-6" />} title="No scans yet" body="Upload the first echo scan for this patient." />
              ) : (
                <ul className="divide-y divide-line">
                  {pScans.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
                      <ScanThumb scan={s} className="h-14 w-16" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{s.id} <span className="text-muted">· {s.scanType}</span></p>
                        <p className="text-xs text-muted">{s.view} · {s.phase} · {fmtDate(s.date)} · Quality {s.quality ?? "—"}</p>
                      </div>
                      <StatusBadge status={s.status} />
                      <Link href={s.status === "Processing" ? `/doctor/processing/${s.id}` : `/doctor/viewer/${s.id}`} className="btn-ghost btn-sm">Open viewer</Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
          {tab === "Analysis results" && (
            <Card bodyClass="p-0">
              {analysed.length === 0 ? <p className="p-8 text-center text-sm text-muted">No completed analyses.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px]">
                    <thead className="border-b border-line bg-surface2"><tr><th className="th">Scan</th><th className="th">Date</th><th className="th">AI class (demo)</th><th className="th">Confidence</th><th className="th">Segmentation</th></tr></thead>
                    <tbody className="divide-y divide-line">
                      {analysed.map((s) => (
                        <tr key={s.id}>
                          <td className="td font-medium"><Link className="hover:text-medblue" href={`/doctor/viewer/${s.id}`}>{s.id}</Link></td>
                          <td className="td text-muted">{fmtDate(s.date)}</td>
                          <td className={`td font-semibold ${labelTone(s.classification?.label)}`}>{s.classification?.label}</td>
                          <td className="td">{Math.round((s.classification?.confidence ?? 0) * 100)}%</td>
                          <td className="td capitalize">{s.segmentation?.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}
          {tab === "Reports" && (
            <Card bodyClass="p-0">
              {analysed.length === 0 ? <p className="p-8 text-center text-sm text-muted">No reports available.</p> : (
                <ul className="divide-y divide-line">
                  {analysed.map((s) => (
                    <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                      <FileText className="h-5 w-5 text-medblue" />
                      <div className="flex-1"><p className="text-sm font-medium">RPT-{s.id.replace("SC-", "")}</p><p className="text-xs text-muted">{s.id} · {fmtDate(s.date)}</p></div>
                      <Link href={`/doctor/reports/${s.id}`} className="btn-ghost btn-sm">Preview</Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
          {tab === "Review history" && (
            <Card><DoctorReviews reviews={pReviews} /></Card>
          )}
        </div>
      </div>

      <PatientForm
        open={edit}
        onClose={() => setEdit(false)}
        initial={p}
        idPreview={p.id}
        onSave={(d) => { updatePatient(p.id, d); log("Edited patient", p.id); toast("Patient updated"); setEdit(false); }}
      />
    </>
  );
}
