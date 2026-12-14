import { Link } from "react-router-dom";
import { Briefcase, CalendarClock, Check, MapPin, Trash2, X } from "lucide-react";
import { employerById, formatDateTime, relativeTime, useStore } from "../../lib/store";
import { PageHeader, StatusBadge, EmptyState } from "../../components/ui";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABEL } from "../../lib/types";
import { useState } from "react";

const FLOW = ["pending", "reviewed", "shortlisted", "interview", "hired"] as const;

export default function SeekerApplications() {
  const { db, currentUser, withdrawApplication } = useStore();
  if (!currentUser) return null;
  const apps = db.applications
    .filter((a) => a.seekerId === currentUser.id)
    .sort((a, b) => b.appliedAt - a.appliedAt);
  const [filter, setFilter] = useState<string>("all");

  const visible = filter === "all" ? apps : apps.filter((a) => a.status === filter);

  return (
    <div>
      <PageHeader
        title="My applications"
        subtitle="Live status updates come straight from the employer and PESO admin."
        actions={<Link to="/seeker/jobs" className="btn-primary">Find more jobs</Link>}
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        <button
          onClick={() => setFilter("all")}
          className={filter === "all" ? "badge bg-navy-700 px-3 py-1.5 text-white" : "badge bg-white px-3 py-1.5 text-slate-600 ring-1 ring-slate-200"}
        >
          All ({apps.length})
        </button>
        {APPLICATION_STATUSES.map((s) => {
          const count = apps.filter((a) => a.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={filter === s ? "badge bg-navy-700 px-3 py-1.5 text-white" : "badge bg-white px-3 py-1.5 text-slate-600 ring-1 ring-slate-200"}
            >
              {APPLICATION_STATUS_LABEL[s]} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications here"
          description="When you apply to a verified vacancy, it will appear here with live status updates."
          action={<Link to="/seeker/jobs" className="btn-primary">Browse jobs</Link>}
        />
      ) : (
        <div className="space-y-3">
          {visible.map((a) => {
            const job = db.jobs.find((j) => j.id === a.jobId);
            const employer = employerById(db, a.employerId);
            const stepIndex = FLOW.indexOf(a.status as (typeof FLOW)[number]);
            return (
              <article key={a.id} className="card-pad">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-navy-900">{job?.title ?? "Job closed"}</h3>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>{employer?.companyName}</span>
                      {job && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> Brgy. {job.barangay}</span>}
                      <span>Applied {relativeTime(a.appliedAt)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge bg-gold-50 text-gold-700 ring-1 ring-gold-200">
                      {a.matchScore}% skills match
                    </span>
                    <StatusBadge status={a.status} />
                  </div>
                </div>

                {a.status === "rejected" ? (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                    <X className="h-4 w-4" /> The employer did not move forward with this application.
                  </div>
                ) : (
                  <ol className="mt-4 grid grid-cols-5 gap-1">
                    {FLOW.map((step, i) => {
                      const done = stepIndex >= i;
                      return (
                        <li key={step} className="text-center">
                          <div className="flex items-center">
                            <span
                              className={
                                done
                                  ? "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-500 text-white"
                                  : "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400"
                              }
                            >
                              {done ? <Check className="h-3.5 w-3.5" /> : <span className="text-[10px]">{i + 1}</span>}
                            </span>
                            {i < FLOW.length - 1 && (
                              <span className={stepIndex > i ? "h-0.5 flex-1 bg-gold-500" : "h-0.5 flex-1 bg-slate-200"} />
                            )}
                          </div>
                          <p className={done ? "mt-1 text-[10px] font-semibold text-gold-700" : "mt-1 text-[10px] font-medium text-slate-400"}>
                            {APPLICATION_STATUS_LABEL[step]}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {a.interviewDate && (
                  <div className="mt-3 flex flex-wrap items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>Interview:</strong> {formatDateTime(a.interviewDate)}
                      {a.interviewNotes && <span className="block text-amber-800">{a.interviewNotes}</span>}
                    </span>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <Link to="/seeker/resume" className="text-xs font-semibold text-navy-700 hover:underline">
                    View submitted resume
                  </Link>
                  {["pending", "reviewed"].includes(a.status) && (
                    <button
                      onClick={() => withdrawApplication(a.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Withdraw
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
