import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BadgeCheck,
  CalendarClock,
  Check,
  Download,
  Filter,
  GraduationCap,
  MapPin,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useStore, downloadCsv, rankedApplications } from "../../lib/store";
import { Avatar, EmptyState, PageHeader, StatusBadge, Toast } from "../../components/ui";
import { matchedSkills, missingSkills, peso } from "../../lib/matching";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABEL, type ApplicationStatus } from "../../lib/types";
import { cn } from "../../lib/cn";

export default function EmployerApplicants() {
  const { db, currentUser, updateApplication, createReferral } = useStore();
  const [params, setParams] = useSearchParams();
  const jobId = params.get("job") ?? "";
  const [statusFilter, setStatusFilter] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  if (!currentUser) return null;
  const myJobs = db.jobs.filter((j) => j.employerId === currentUser.id);
  const selectedJob = myJobs.find((j) => j.id === jobId);

  const rows = useMemo(() => {
    const jobs = selectedJob ? [selectedJob] : myJobs;
    return jobs
      .flatMap((job) => rankedApplications(db, job))
      .filter((row) => (statusFilter ? row.application.status === statusFilter : true))
      .sort((a, b) => b.score - a.score);
  }, [db, jobId, statusFilter, myJobs.length]);

  const active = rows.find((r) => r.application.id === activeId);
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  function exportRanking() {
    downloadCsv(
      `applicants-${selectedJob?.title ?? "all-jobs"}.csv`.replace(/\s+/g, "-").toLowerCase(),
      [
        ["Rank", "Applicant", "Barangay", "Job", "Skills match %", "Rank score", "Status", "Applied"],
        ...rows.map((r, i) => [
          i + 1,
          r.user?.name ?? "",
          r.user?.barangay ?? "",
          r.job?.title ?? "",
          r.storedScore,
          r.score,
          APPLICATION_STATUS_LABEL[r.application.status],
          new Date(r.application.appliedAt).toISOString().slice(0, 10),
        ]),
      ],
    );
    notify("Applicant ranking exported to CSV.");
  }

  return (
    <div>
      <PageHeader
        title="Applicants"
        subtitle="Automatically filtered and ranked by skills, education, and barangay proximity."
        actions={
          <button onClick={exportRanking} className="btn-ghost">
            <Download className="h-4 w-4" /> Export ranking (CSV)
          </button>
        }
      />

      <div className="card-pad mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex min-w-[14rem] flex-1 items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-slate-400" />
          <select
            value={jobId}
            onChange={(e) => setParams(e.target.value ? { job: e.target.value } : {})}
            className="input"
          >
            <option value="">All my vacancies ({myJobs.length})</option>
            {myJobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({db.applications.filter((a) => a.jobId === j.id).length})
              </option>
            ))}
          </select>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input sm:max-w-52">
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>{APPLICATION_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants to show"
          description="When job seekers apply to your verified vacancies, they appear here already ranked."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="hidden grid-cols-12 gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase md:grid">
            <span className="col-span-1">Rank</span>
            <span className="col-span-4">Applicant</span>
            <span className="col-span-3">Vacancy</span>
            <span className="col-span-2">Match score</span>
            <span className="col-span-2">Status</span>
          </div>
          <div className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <button
                key={row.application.id}
                onClick={() => setActiveId(row.application.id)}
                className="grid w-full grid-cols-12 items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
              >
                <span className="col-span-2 text-xs font-extrabold text-slate-400 md:col-span-1">#{i + 1}</span>
                <span className="col-span-10 flex items-center gap-2.5 md:col-span-4">
                  <Avatar name={row.user?.name ?? "Applicant"} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-navy-900">{row.user?.name}</span>
                    <span className="block truncate text-[11px] text-slate-500">
                      Brgy. {row.user?.barangay} · {row.profile?.skills.length ?? 0} skills
                    </span>
                  </span>
                </span>
                <span className="col-span-6 truncate text-xs text-slate-600 md:col-span-3">
                  {row.job?.title}
                </span>
                <span className="col-span-4 md:col-span-2">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                      <span className="block h-full rounded-full bg-gold-500" style={{ width: `${row.score}%` }} />
                    </span>
                    <span className="text-xs font-bold text-gold-700">{row.score}%</span>
                  </span>
                </span>
                <span className="col-span-2">
                  <StatusBadge status={row.application.status} />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Applicant detail */}
      {active && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setActiveId(null)} />
          <aside className="relative h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold-500" />
                <p className="text-sm font-bold text-navy-900">Rank score {active.score}%</p>
                <span className="badge bg-slate-100 text-slate-600">Skills {active.storedScore}%</span>
              </div>
              <button onClick={() => setActiveId(null)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-3">
                <Avatar name={active.user?.name ?? "Applicant"} />
                <div>
                  <h2 className="text-lg font-extrabold text-navy-900">{active.user?.name}</h2>
                  <p className="text-xs text-slate-500">
                    Applied for <span className="font-semibold">{active.job?.title}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" /> Brgy. {active.user?.barangay}
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <GraduationCap className="h-3.5 w-3.5 text-slate-400" /> {active.profile?.education[0]?.level ?? "Not stated"}
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <UserRound className="h-3.5 w-3.5 text-slate-400" /> {active.profile?.experience.length ?? 0} work entries
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <BadgeCheck className="h-3.5 w-3.5 text-gold-500" /> {active.profile?.certifications.length ?? 0} certificates
                </span>
              </div>

              {active.job && (
                <div className="mt-4 rounded-xl border border-slate-200 p-3">
                  <p className="text-xs font-bold text-navy-900">Skill comparison</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold tracking-wide text-gold-700 uppercase">Matched</p>
                      <ul className="mt-1 space-y-0.5">
                        {matchedSkills(active.profile?.skills ?? [], active.job.requiredSkills).map((s) => (
                          <li key={s} className="flex items-center gap-1 text-xs text-slate-700"><Check className="h-3 w-3 text-gold-500" /> {s}</li>
                        ))}
                        {matchedSkills(active.profile?.skills ?? [], active.job.requiredSkills).length === 0 && (
                          <li className="text-xs text-slate-500">None</li>
                        )}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-wide text-rose-600 uppercase">Missing</p>
                      <ul className="mt-1 space-y-0.5">
                        {missingSkills(active.profile?.skills ?? [], active.job.requiredSkills).map((s) => (
                          <li key={s} className="flex items-center gap-1 text-xs text-slate-600"><X className="h-3 w-3 text-rose-400" /> {s}</li>
                        ))}
                        {missingSkills(active.profile?.skills ?? [], active.job.requiredSkills).length === 0 && (
                          <li className="text-xs text-gold-600">All required skills present</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {active.profile?.bio && (
                <div className="mt-4">
                  <p className="text-xs font-bold text-navy-900">Career objective</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{active.profile.bio}</p>
                </div>
              )}

              <div className="mt-4">
                <p className="text-xs font-bold text-navy-900">Work experience</p>
                <div className="mt-1.5 space-y-2">
                  {active.profile?.experience.map((x) => (
                    <div key={x.id} className="rounded-lg bg-slate-50 px-3 py-2">
                      <p className="text-xs font-semibold text-slate-800">{x.position}</p>
                      <p className="text-[11px] text-slate-500">{x.company} · {x.startYear}–{x.endYear || "Present"}</p>
                    </div>
                  ))}
                  {!active.profile?.experience.length && <p className="text-xs text-slate-500">No experience listed.</p>}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-bold text-navy-900">Skills</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {active.profile?.skills.map((s) => (
                    <span key={s} className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", active.job?.requiredSkills.includes(s) ? "bg-gold-50 text-gold-700" : "bg-slate-100 text-slate-600")}>{s}</span>
                  ))}
                </div>
              </div>

              {/* Status update */}
              <div className="mt-5 rounded-xl border border-navy-100 bg-navy-50/50 p-3">
                <p className="text-xs font-bold text-navy-900">Update application status</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {APPLICATION_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        updateApplication(active.application.id, { status: s });
                        if (["shortlisted", "interview", "hired"].includes(s)) {
                          createReferral(active.application.id);
                        }
                        notify(`Status set to ${APPLICATION_STATUS_LABEL[s]}.`);
                      }}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                        active.application.status === s ? "bg-navy-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
                      )}
                    >
                      {APPLICATION_STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>

                <form
                  className="mt-3 space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = new FormData(e.currentTarget);
                    const hasDate = Boolean(form.get("interviewDate"));
                    updateApplication(active.application.id, {
                      interviewDate: String(form.get("interviewDate") ?? ""),
                      interviewNotes: String(form.get("interviewNotes") ?? ""),
                      status: (hasDate ? "interview" : active.application.status) as ApplicationStatus,
                    });
                    if (hasDate) createReferral(active.application.id);
                    notify("Interview schedule saved.");
                  }}
                >
                  <div>
                    <label className="label">Interview schedule</label>
                    <input
                      type="datetime-local"
                      name="interviewDate"
                      className="input"
                      defaultValue={active.application.interviewDate ?? ""}
                    />
                  </div>
                  <div>
                    <label className="label">Notes for the applicant</label>
                    <textarea
                      name="interviewNotes"
                      className="input min-h-16"
                      defaultValue={active.application.interviewNotes ?? ""}
                      placeholder="Report to the site office with valid ID and TESDA certificate."
                    />
                  </div>
                  <button className="btn-primary w-full text-xs" type="submit">
                    <CalendarClock className="h-4 w-4" /> Save schedule & notes
                  </button>
                </form>
              </div>

              {(() => {
                const referral = db.referrals.find((r) => r.applicationId === active.application.id);
                if (!referral) return null;
                return (
                  <Link
                    to={`/verify/${referral.code}`}
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-gold-50 px-3 py-2 text-xs font-bold text-gold-800 hover:bg-gold-100"
                  >
                    <Check className="h-4 w-4" /> Referral slip {referral.code} · view QR
                  </Link>
                );
              })()}

              <p className="mt-3 text-[11px] text-slate-400">
                Salary offered: {active.job ? `${peso(active.job.salaryMin)} – ${peso(active.job.salaryMax)}` : "—"}
              </p>
            </div>
          </aside>
        </div>
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
