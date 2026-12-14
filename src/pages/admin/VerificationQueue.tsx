import { useState } from "react";
import { BadgeCheck, Building2, Check, ExternalLink, FileText, ShieldX, X } from "lucide-react";
import { useStore, formatDate } from "../../lib/store";
import { EmptyState, PageHeader, Toast } from "../../components/ui";
import type { EmployerProfile } from "../../lib/types";
import { cn } from "../../lib/cn";

export default function VerificationQueue() {
  const { db, setVerification } = useStore();
  const [tab, setTab] = useState<"pending" | "verified" | "rejected">("pending");
  const [preview, setPreview] = useState<EmployerProfile | null>(null);
  const [toast, setToast] = useState("");

  const rows = db.employerProfiles
    .filter((e) => e.verificationStatus === tab)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  function decide(profile: EmployerProfile, status: "verified" | "rejected") {
    setVerification(profile.userId, status);
    setPreview(null);
    setToast(
      status === "verified"
        ? `${profile.companyName} is now verified. Their vacancies are live.`
        : `${profile.companyName} was rejected. They can resubmit documents.`,
    );
    setTimeout(() => setToast(""), 3000);
  }

  return (
    <div>
      <PageHeader
        title="Employer verification queue"
        subtitle="Check business permits before approving an employer to post jobs."
      />

      <div className="mb-4 flex gap-1.5">
        {(["pending", "verified", "rejected"] as const).map((t) => {
          const count = db.employerProfiles.filter((e) => e.verificationStatus === t).length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition",
                tab === t ? "bg-navy-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
              )}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={BadgeCheck}
          title={`No ${tab} employers`}
          description="New business registrations appear here for PESO review. Employers cannot post live jobs until verified."
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {rows.map((e) => {
            const user = db.users.find((u) => u.id === e.userId);
            const jobs = db.jobs.filter((j) => j.employerId === e.userId);
            return (
              <article key={e.userId} className="card-pad">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-navy-900">{e.companyName}</h3>
                    <p className="text-xs text-slate-500">{e.industry} · Brgy. {e.barangay}</p>
                    <p className="text-[11px] text-slate-400">
                      Contact: {user?.name} · {user?.phone} · {user?.email}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "badge shrink-0",
                      e.verificationStatus === "verified"
                        ? "bg-gold-50 text-gold-700"
                        : e.verificationStatus === "pending"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-700",
                    )}
                  >
                    {e.verificationStatus}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-xs text-slate-600">{e.description || "No business description provided."}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span>Registered {formatDate(e.updatedAt)}</span>
                  <span>·</span>
                  <span>{jobs.length} job post(s)</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700">
                    {e.permitFileName ?? "No permit uploaded"}
                  </span>
                  {e.permitFileName && (
                    <button onClick={() => setPreview(e)} className="inline-flex items-center gap-1 text-[11px] font-bold text-navy-700 hover:underline">
                      <ExternalLink className="h-3 w-3" /> Open permit
                    </button>
                  )}
                </div>

                {e.verificationStatus !== "verified" && (
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => decide(e, "verified")} className="btn-gold flex-1 text-xs">
                      <Check className="h-4 w-4" /> Approve employer
                    </button>
                    <button onClick={() => decide(e, "rejected")} className="btn-ghost flex-1 text-xs !text-rose-700">
                      <ShieldX className="h-4 w-4" /> Reject
                    </button>
                  </div>
                )}
                {e.verificationStatus === "verified" && (
                  <button onClick={() => decide(e, "rejected")} className="mt-3 text-[11px] font-semibold text-slate-400 hover:text-rose-600">
                    Revoke verification
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/60 p-4">
          <div className="mx-auto max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-sm font-bold text-navy-900">Business permit review</p>
                <p className="text-xs text-slate-500">{preview.companyName}</p>
              </div>
              <button onClick={() => setPreview(null)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                <FileText className="mx-auto h-12 w-12 text-slate-400" />
                <p className="mt-3 text-sm font-semibold text-slate-800">{preview.permitFileName}</p>
                <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                  This area renders the uploaded permit from Convex Storage. In this demo build the
                  file itself is not stored, so a placeholder is shown.
                </p>
              </div>
              <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <p><span className="font-semibold">Business:</span> {preview.companyName}</p>
                <p><span className="font-semibold">Industry:</span> {preview.industry}</p>
                <p><span className="font-semibold">Address:</span> {preview.address || "—"}, Brgy. {preview.barangay}</p>
                <p><span className="font-semibold">Owner account:</span> {db.users.find((u) => u.id === preview.userId)?.name}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => decide(preview, "verified")} className="btn-gold flex-1">
                  <Check className="h-4 w-4" /> Approve
                </button>
                <button onClick={() => decide(preview, "rejected")} className="btn-ghost flex-1 !text-rose-700">
                  <ShieldX className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
