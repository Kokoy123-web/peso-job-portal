import { Link } from "react-router-dom";
import { FileText, QrCode, ScanLine } from "lucide-react";
import { useStore } from "../../lib/store";
import { PageHeader, EmptyState } from "../../components/ui";
import { REFERRAL_STATUS_LABEL } from "../../lib/types";
import { cn } from "../../lib/cn";

const STATUS_CLS: Record<string, string> = {
  issued: "bg-navy-50 text-navy-700 ring-navy-200",
  interviewed: "bg-amber-50 text-amber-800 ring-amber-200",
  hired: "bg-gold-50 text-gold-700 ring-gold-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function ReferralSlips() {
  const { db, currentUser } = useStore();
  if (!currentUser) return null;

  const slips = db.referrals
    .filter((r) => r.seekerId === currentUser.id)
    .sort((a, b) => b.issuedAt - a.issuedAt);

  return (
    <div>
      <PageHeader
        title="Referral slips"
        subtitle="Download your official PESO referral slip with a scannable QR code."
      />

      {slips.length === 0 ? (
        <EmptyState
          icon={QrCode}
          title="No referral slips yet"
          description="When PESO or an employer approves your application, a referral slip with a QR code appears here."
          action={
            <Link to="/seeker/applications" className="btn-primary">
              View my applications
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {slips.map((r) => {
            const job = db.jobs.find((j) => j.id === r.jobId);
            const employer = db.employerProfiles.find((e) => e.userId === r.employerId);
            return (
              <article key={r.id} className="card-pad flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900">{job?.title ?? "Vacancy"}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {employer?.companyName} · Brgy. {job?.barangay}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <ScanLine className="h-3.5 w-3.5" /> {r.code} · Issued{" "}
                    {new Date(r.issuedAt).toLocaleDateString("en-PH")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("badge ring-1", STATUS_CLS[r.status])}>
                    {REFERRAL_STATUS_LABEL[r.status]}
                  </span>
                  <Link to={`/seeker/referral/${r.id}`} className="btn-primary text-xs">
                    <FileText className="h-3.5 w-3.5" /> Open slip
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
