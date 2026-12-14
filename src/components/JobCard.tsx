import { Link } from "react-router-dom";
import { BadgeCheck, Bookmark, Briefcase, MapPin, PhilippinePeso, Clock, Users } from "lucide-react";
import type { EmployerProfile, Job } from "../lib/types";
import { peso } from "../lib/matching";
import { MatchBadge } from "./ui";
import { relativeTime } from "../lib/store";

export function JobCard({
  job,
  employer,
  score,
  applied,
  onApply,
  onOpen,
  actionLabel,
  saved,
  onToggleSave,
}: {
  job: Job;
  employer?: EmployerProfile;
  score?: number;
  applied?: boolean;
  onApply?: () => void;
  onOpen?: () => void;
  actionLabel?: string;
  saved?: boolean;
  onToggleSave?: () => void;
}) {
  return (
    <article className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-sm font-extrabold text-navy-700">
          {(employer?.companyName ?? "P").slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[15px] font-bold text-navy-900 group-hover:text-navy-700">
              {onOpen ? (
                <button onClick={onOpen} className="text-left hover:underline">
                  {job.title}
                </button>
              ) : (
                job.title
              )}
            </h3>
            {typeof score === "number" && <MatchBadge score={score} />}
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
            {employer?.companyName ?? "Employer"}
            {employer?.verificationStatus === "verified" && (
              <BadgeCheck className="h-3.5 w-3.5 text-gold-500" aria-label="PESO verified" />
            )}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="badge bg-slate-100 text-slate-600">{job.employmentType}</span>
        <span className="badge bg-slate-100 text-slate-600">{job.category}</span>
        <span className="badge bg-slate-100 text-slate-600">{job.minEducation}</span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" /> Brgy. {job.barangay}
        </div>
        <div className="flex items-center gap-1.5">
          <PhilippinePeso className="h-3.5 w-3.5 text-slate-400" />
          {peso(job.salaryMin)}–{peso(job.salaryMax)}
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-slate-400" /> {job.slots} slot{job.slots === 1 ? "" : "s"}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" /> {relativeTime(job.createdAt)}
        </div>
      </dl>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <div className="flex flex-1 flex-wrap gap-1">
          {job.requiredSkills.slice(0, 3).map((s) => (
            <span key={s} className="rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-700">
              {s}
            </span>
          ))}
        </div>
        {onToggleSave && (
          <button
            onClick={onToggleSave}
            aria-label={saved ? "Remove from saved jobs" : "Save job"}
            aria-pressed={saved}
            title={saved ? "Saved" : "Save this job"}
            className={
              saved
                ? "grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-700 text-white"
                : "grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-navy-300 hover:text-navy-700"
            }
          >
            <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
          </button>
        )}
        {onApply && (
          <button
            onClick={onApply}
            disabled={applied}
            className={applied ? "btn-ghost !px-3 !py-1.5 text-xs" : "btn-primary !px-3 !py-1.5 text-xs"}
          >
            {applied ? "Applied" : (actionLabel ?? "Apply now")}
          </button>
        )}
      </div>
    </article>
  );
}

export function JobRowLink({ job, employer }: { job: Job; employer?: EmployerProfile }) {
  return (
    <Link
      to={`/jobs?q=${encodeURIComponent(job.title)}`}
      className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-navy-200 hover:bg-slate-50"
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-navy-50 text-navy-700">
        <Briefcase className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-navy-900">{job.title}</span>
        <span className="block truncate text-xs text-slate-500">
          {employer?.companyName} · Brgy. {job.barangay}
        </span>
      </span>
      <span className="shrink-0 text-[11px] font-semibold text-gold-600">Open</span>
    </Link>
  );
}
