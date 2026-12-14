import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Check,
  MapPin,
  PhilippinePeso,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useStore, publicJobs, employerById } from "../../lib/store";
import { PageHeader, Toast } from "../../components/ui";
import { JobCard } from "../../components/JobCard";
import { matchedSkills, missingSkills, peso, skillsMatchScore } from "../../lib/matching";
import { BARANGAYS } from "../../lib/demoData";
import { EMPLOYMENT_TYPES, JOB_CATEGORIES, type Job } from "../../lib/types";

export default function JobFeed() {
  const { db, currentUser, currentSeekerProfile, applyToJob, toggleSavedJob } = useStore();
  const [q, setQ] = useState("");
  const [barangay, setBarangay] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [openJob, setOpenJob] = useState<Job | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  if (!currentUser) return null;
  const mySkills = currentSeekerProfile?.skills ?? [];
  const appliedIds = new Set(db.applications.filter((a) => a.seekerId === currentUser.id).map((a) => a.jobId));
  const savedIds = new Set(db.savedJobs.filter((s) => s.seekerId === currentUser.id).map((s) => s.jobId));

  const jobs = useMemo(() => {
    const term = q.trim().toLowerCase();
    return publicJobs(db)
      .filter((job) => {
        const employer = employerById(db, job.employerId);
        const hay = [job.title, job.description, job.category, employer?.companyName ?? "", ...job.requiredSkills]
          .join(" ")
          .toLowerCase();
        if (term && !hay.includes(term)) return false;
        if (barangay && job.barangay !== barangay) return false;
        if (category && job.category !== category) return false;
        if (type && job.employmentType !== type) return false;
        if (maxSalary && job.salaryMax > Number(maxSalary)) return false;
        return true;
      })
      .map((job) => ({ job, score: skillsMatchScore(mySkills, job.requiredSkills) }))
      .sort((a, b) => b.score - a.score || b.job.createdAt - a.job.createdAt);
  }, [db, q, barangay, category, type, maxSalary, mySkills]);

  function handleApply(job: Job) {
    const result = applyToJob(job);
    setToast({ msg: result.message, tone: result.ok ? "success" : "error" });
    setTimeout(() => setToast(null), 3200);
  }

  function handleSave(job: Job) {
    const result = toggleSavedJob(job.id);
    setToast({ msg: result.message, tone: result.ok ? "success" : "error" });
    setTimeout(() => setToast(null), 3200);
  }

  const detail = openJob ? { job: openJob, score: skillsMatchScore(mySkills, openJob.requiredSkills) } : null;

  return (
    <div>
      <PageHeader
        title="Find local jobs"
        subtitle={`${jobs.length} verified vacancies · matching is based on your ${mySkills.length} skills`}
        actions={
          <Link to="/seeker/profile" className="btn-ghost">
            <SlidersHorizontal className="h-4 w-4" /> Edit my skills
          </Link>
        }
      />

      <div className="card-pad mb-5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex min-w-[14rem] flex-1 items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search job title, employer, or skill"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            {q && <button onClick={() => setQ("")} aria-label="Clear"><X className="h-4 w-4 text-slate-400" /></button>}
          </div>
          <select value={barangay} onChange={(e) => setBarangay(e.target.value)} className="input sm:max-w-44">
            <option value="">All barangays</option>
            {BARANGAYS.map((b) => <option key={b} value={b}>Brgy. {b}</option>)}
          </select>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
            <option value="">All categories</option>
            {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="input">
            <option value="">All employment types</option>
            {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={maxSalary} onChange={(e) => setMaxSalary(e.target.value)} className="input">
            <option value="">Any salary range</option>
            <option value="12000">Up to ₱12,000 / month</option>
            <option value="18000">Up to ₱18,000 / month</option>
            <option value="25000">Up to ₱25,000 / month</option>
            <option value="50000">Up to ₱50,000 / month</option>
          </select>
        </div>
      </div>

      {mySkills.length === 0 && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Add skills in your profile to see your skills match percent on each job.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {jobs.map(({ job, score }) => (
          <JobCard
            key={job.id}
            job={job}
            employer={employerById(db, job.employerId)}
            score={mySkills.length ? score : undefined}
            applied={appliedIds.has(job.id)}
            saved={savedIds.has(job.id)}
            onToggleSave={() => handleSave(job)}
            onApply={() => handleApply(job)}
            onOpen={() => setOpenJob(job)}
          />
        ))}
      </div>
      {jobs.length === 0 && (
        <div className="card-pad text-center text-sm text-slate-500">
          No jobs match your filters. Try a wider search.
        </div>
      )}

      {/* Detail drawer */}
      {detail && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpenJob(null)} />
          <aside className="relative h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <span className="badge bg-navy-50 text-navy-700">{detail.job.category}</span>
              <button onClick={() => setOpenJob(null)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <h2 className="text-xl font-extrabold text-navy-900">{detail.job.title}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                {employerById(db, detail.job.employerId)?.companyName}
                <BadgeCheck className="h-4 w-4 text-gold-500" />
                <span className="text-xs font-semibold text-gold-600">PESO verified</span>
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <MapPin className="h-4 w-4 text-slate-400" /> Brgy. {detail.job.barangay}
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <PhilippinePeso className="h-4 w-4 text-slate-400" />
                  {peso(detail.job.salaryMin)}–{peso(detail.job.salaryMax)}
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <Briefcase className="h-4 w-4 text-slate-400" /> {detail.job.employmentType}
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2">
                  <Users className="h-4 w-4 text-slate-400" /> {detail.job.slots} slot(s)
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-gold-200 bg-gold-50 p-4">
                <p className="flex items-center gap-1.5 text-sm font-bold text-gold-900">
                  <Sparkles className="h-4 w-4" /> Skills match: {mySkills.length ? `${detail.score}%` : "Add skills"}
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gold-100">
                  <div className="h-full rounded-full bg-gold-500" style={{ width: `${detail.score}%` }} />
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-bold tracking-wide text-gold-800 uppercase">You have</p>
                    <ul className="mt-1 space-y-1">
                      {matchedSkills(mySkills, detail.job.requiredSkills).map((s) => (
                        <li key={s} className="flex items-center gap-1 text-xs text-gold-900">
                          <Check className="h-3.5 w-3.5" /> {s}
                        </li>
                      ))}
                      {matchedSkills(mySkills, detail.job.requiredSkills).length === 0 && (
                        <li className="text-xs text-gold-800">None yet</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold tracking-wide text-gold-800 uppercase">Skill gap</p>
                    <ul className="mt-1 space-y-1">
                      {missingSkills(mySkills, detail.job.requiredSkills).map((s) => (
                        <li key={s} className="flex items-center gap-1 text-xs text-gold-900/70">
                          <X className="h-3.5 w-3.5" /> {s}
                        </li>
                      ))}
                      {missingSkills(mySkills, detail.job.requiredSkills).length === 0 && (
                        <li className="text-xs text-gold-800">No gaps — great fit!</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              <h3 className="mt-5 text-sm font-bold text-navy-900">Job description</h3>
              <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-600">{detail.job.description}</p>

              <h3 className="mt-4 text-sm font-bold text-navy-900">Requirements</h3>
              <ul className="mt-1.5 space-y-1 text-sm text-slate-600">
                <li>• Minimum education: {detail.job.minEducation}</li>
                <li>• Experience: {detail.job.experienceLevel}</li>
                {detail.job.requiredSkills.map((s) => <li key={s}>• {s}</li>)}
              </ul>

              <div className="sticky bottom-0 mt-6 flex gap-2 border-t border-slate-100 bg-white py-3">
                <Link to="/seeker/resume" className="btn-ghost flex-1">View my resume</Link>
                <button
                  className="btn-ghost"
                  onClick={() => handleSave(detail.job)}
                  aria-pressed={savedIds.has(detail.job.id)}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={savedIds.has(detail.job.id) ? "currentColor" : "none"}
                  />
                  {savedIds.has(detail.job.id) ? "Saved" : "Save"}
                </button>
                <button
                  className="btn-primary flex-1"
                  disabled={appliedIds.has(detail.job.id)}
                  onClick={() => handleApply(detail.job)}
                >
                  {appliedIds.has(detail.job.id) ? "Already applied" : "Apply with my resume"}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {toast && <Toast message={toast.msg} tone={toast.tone} />}
    </div>
  );
}
