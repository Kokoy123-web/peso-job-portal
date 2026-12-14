import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, Briefcase, CalendarDays, CheckCircle2, MapPin, ScanLine, ShieldAlert, UserRound } from "lucide-react";
import { Brand } from "../components/AppShell";
import { useStore } from "../lib/store";
import { PesoSeal } from "../components/PesoSeal";
import { REFERRAL_STATUS_LABEL, type ReferralStatus } from "../lib/types";
import { MUNICIPALITY, PROVINCE } from "../lib/demoData";
import { cn } from "../lib/cn";

const STATUS_CLS: Record<string, string> = {
  issued: "bg-navy-50 text-navy-700 ring-navy-200",
  interviewed: "bg-amber-50 text-amber-800 ring-amber-200",
  hired: "bg-gold-50 text-gold-700 ring-gold-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const ACTIONS: { status: ReferralStatus; label: string; cls: string }[] = [
  { status: "interviewed", label: "Interviewed", cls: "btn-ghost" },
  { status: "hired", label: "Hired", cls: "btn-gold" },
  { status: "rejected", label: "Rejected", cls: "btn-ghost !text-rose-600 !border-rose-200" },
];

export default function VerifyReferral() {
  const { code = "" } = useParams();
  const { db, currentUser, updateReferralByCode } = useStore();
  const [message, setMessage] = useState("");

  const referral = db.referrals.find((r) => r.code.toUpperCase() === code.toUpperCase());
  const seeker = referral && db.users.find((u) => u.id === referral.seekerId);
  const job = referral && db.jobs.find((j) => j.id === referral.jobId);
  const employer = referral && db.employerProfiles.find((e) => e.userId === referral.employerId);

  const canUpdate =
    !!currentUser &&
    !!referral &&
    (currentUser.id === referral.employerId || currentUser.role === "peso_admin");

  function update(status: ReferralStatus) {
    const res = updateReferralByCode(code, status);
    setMessage(res.message);
    setTimeout(() => setMessage(""), 3000);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <Link to="/" className="text-sm font-semibold text-slate-500 hover:text-navy-800">
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-5 text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-700">
            <ScanLine className="h-3.5 w-3.5" /> QR referral verification
          </p>
        </div>

        {!referral ? (
          <div className="card-pad text-center">
            <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="mt-3 text-xl font-extrabold text-navy-900">Invalid referral slip</h1>
            <p className="mt-1 text-sm text-slate-500">
              The code <span className="font-mono font-semibold">{code}</span> does not match any PESO
              referral. Ask the applicant to check the slip.
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-slate-200 bg-navy-900 px-5 py-4 text-white">
              <PesoSeal size={44} />
              <div className="flex-1">
                <p className="text-[10px] tracking-wide text-white/60 uppercase">
                  Republic of the Philippines · DOLE
                </p>
                <p className="text-sm font-extrabold">PESO Referral Verification</p>
                <p className="text-[11px] text-white/60">
                  {MUNICIPALITY}, {PROVINCE}
                </p>
              </div>
              <BadgeCheck className="h-6 w-6 text-gold-300" />
            </div>

            <div className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Referral No.
                  </p>
                  <p className="text-lg font-extrabold tracking-wide text-navy-900">{referral.code}</p>
                </div>
                <span className={cn("badge ring-1", STATUS_CLS[referral.status])}>
                  {REFERRAL_STATUS_LABEL[referral.status]}
                </span>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Info icon={UserRound} label="Applicant" value={seeker?.name ?? "—"} />
                <Info icon={MapPin} label="Barangay" value={seeker ? `Brgy. ${seeker.barangay}` : "—"} />
                <Info icon={Briefcase} label="Employer" value={employer?.companyName ?? "—"} />
                <Info icon={Briefcase} label="Position" value={job?.title ?? "—"} />
                <Info
                  icon={CalendarDays}
                  label="Date issued"
                  value={new Date(referral.issuedAt).toLocaleDateString("en-PH", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                />
                <Info icon={BadgeCheck} label="Valid for" value="30 days from issue" />
              </div>

              <div className="mt-4 rounded-xl bg-gold-50 px-3 py-2 text-xs text-gold-900">
                <p className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="h-4 w-4" /> This slip is authentic
                </p>
                <p className="mt-0.5 text-gold-800">
                  It was issued by the PESO office of {MUNICIPALITY}. No placement fee was collected.
                </p>
              </div>

              {canUpdate ? (
                <div className="mt-4 rounded-xl border border-navy-100 bg-navy-50/50 p-3">
                  <p className="text-xs font-bold text-navy-900">Update hiring status</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Your update is saved to the applicant dashboard right away.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ACTIONS.map((a) => (
                      <button
                        key={a.status}
                        onClick={() => update(a.status)}
                        className={cn(a.cls, "text-xs", referral.status === a.status && "ring-2 ring-navy-400")}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                  {message && <p className="mt-2 text-xs font-semibold text-gold-700">{message}</p>}
                </div>
              ) : (
                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  {currentUser
                    ? "Only the referred employer or a PESO admin can update the hiring status."
                    : "Sign in as the employer to update this applicant's hiring status."}
                  {!currentUser && (
                    <Link to="/signin" className="ml-1 font-bold text-navy-700 hover:underline">
                      Sign in
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">{label}</p>
        <p className="truncate text-xs font-semibold text-slate-700">{value}</p>
      </div>
    </div>
  );
}
