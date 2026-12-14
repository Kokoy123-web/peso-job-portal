import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CalendarDays,
  Check,
  Edit3,
  Lock,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useStore } from "../../lib/store";
import { EmptyState, PageHeader, Toast } from "../../components/ui";
import { peso } from "../../lib/matching";
import { BARANGAYS, MUNICIPALITY } from "../../lib/demoData";
import {
  EDUCATION_LEVELS,
  EMPLOYMENT_TYPES,
  JOB_CATEGORIES,
  SKILL_OPTIONS,
  type Job,
} from "../../lib/types";

const EXPERIENCE_LEVELS = ["Entry level", "1-2 years", "3-5 years", "5+ years"] as const;

export default function EmployerJobs() {
  const { db, currentUser, currentEmployerProfile, saveJob, closeJob, reopenJob, deleteJob } = useStore();
  const [editing, setEditing] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");

  if (!currentUser) return null;
  const myJobs = db.jobs.filter((j) => j.employerId === currentUser.id).sort((a, b) => b.createdAt - a.createdAt);
  const verified = currentEmployerProfile?.verificationStatus === "verified";

  const blank: Partial<Job> = {
    title: "",
    description: "",
    category: "Others",
    employmentType: "Full-time",
    salaryMin: 12000,
    salaryMax: 16000,
    barangay: currentEmployerProfile?.barangay ?? currentUser.barangay,
    municipality: MUNICIPALITY,
    requiredSkills: [],
    minEducation: "High School",
    experienceLevel: "Entry level",
    slots: 1,
    status: "open",
  };

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const skills = form.getAll("skills").map(String);
    saveJob({
      ...(editing ?? blank),
      id: editing?.id,
      employerId: currentUser!.id,
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? "Others"),
      employmentType: String(form.get("employmentType")) as Job["employmentType"],
      salaryMin: Number(form.get("salaryMin") ?? 0),
      salaryMax: Number(form.get("salaryMax") ?? 0),
      barangay: String(form.get("barangay") ?? ""),
      minEducation: String(form.get("minEducation")) as Job["minEducation"],
      experienceLevel: String(form.get("experienceLevel")) as Job["experienceLevel"],
      slots: Number(form.get("slots") ?? 1),
      requiredSkills: skills,
      status: editing?.status ?? "open",
      municipality: MUNICIPALITY,
    });
    setShowForm(false);
    setEditing(null);
    setToast("Vacancy saved. It is live once your business is PESO verified.");
    setTimeout(() => setToast(""), 3000);
  }

  const formJob = editing ?? (blank as Job);

  return (
    <div>
      <PageHeader
        title="Job vacancies"
        subtitle={`${myJobs.filter((j) => j.status === "open").length} active · ${myJobs.length} total`}
        actions={
          <button
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> New vacancy
          </button>
        }
      />

      {!verified && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          PESO has not yet verified your business. Posts are saved as hidden from job seekers until
          verification is complete.
        </div>
      )}

      {myJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No vacancies yet"
          description="Create your first job post. Add required skills so PESO can rank matched applicants automatically."
          action={<button onClick={() => setShowForm(true)} className="btn-primary">Create vacancy</button>}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {myJobs.map((job) => {
            const apps = db.applications.filter((a) => a.jobId === job.id);
            const avg = apps.length
              ? Math.round(apps.reduce((sum, a) => sum + a.matchScore, 0) / apps.length)
              : 0;
            return (
              <article key={job.id} className="card-pad">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={job.status === "open" ? "badge bg-gold-50 text-gold-700" : "badge bg-slate-100 text-slate-500"}>
                        {job.status === "open" ? "Open" : "Closed"}
                      </span>
                      <span className="badge bg-slate-100 text-slate-600">{job.employmentType}</span>
                    </div>
                    <h3 className="mt-2 truncate text-base font-bold text-navy-900">{job.title}</h3>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> Brgy. {job.barangay}</span>
                      <span>{peso(job.salaryMin)}–{peso(job.salaryMax)}</span>
                      <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {job.slots} slot(s)</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-xl bg-navy-50 px-3 py-2 text-center">
                    <span className="block text-lg font-extrabold leading-none text-navy-800">{apps.length}</span>
                    <span className="block text-[10px] font-semibold text-navy-600">applicants</span>
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {job.requiredSkills.map((s) => (
                    <span key={s} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">{s}</span>
                  ))}
                  {job.requiredSkills.length === 0 && <span className="text-[11px] text-slate-400">No required skills set</span>}
                </div>

                {apps.length > 0 && (
                  <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span>Average skills match</span>
                      <span className="text-gold-700">{avg}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-gold-500" style={{ width: `${avg}%` }} />
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                  <Link to={`/employer/applicants?job=${job.id}`} className="btn-soft !px-2.5 !py-1.5 text-[11px]">
                    <Users className="h-3.5 w-3.5" /> Applicants
                  </Link>
                  <button
                    onClick={() => {
                      setEditing(job);
                      setShowForm(true);
                    }}
                    className="btn-ghost !px-2.5 !py-1.5 text-[11px]"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  {job.status === "open" ? (
                    <button onClick={() => closeJob(job.id)} className="btn-ghost !px-2.5 !py-1.5 text-[11px]">
                      <Lock className="h-3.5 w-3.5" /> Close
                    </button>
                  ) : (
                    <button onClick={() => reopenJob(job.id)} className="btn-ghost !px-2.5 !py-1.5 text-[11px]">
                      <RotateCcw className="h-3.5 w-3.5" /> Reopen
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${job.title}" and its applications?`)) deleteJob(job.id);
                    }}
                    className="btn-ghost ml-auto !px-2.5 !py-1.5 text-[11px] !text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/50 p-3 sm:p-6">
          <div className="mx-auto max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-navy-900">{editing ? "Edit vacancy" : "New vacancy"}</h2>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
              <div>
                <label className="label">Job title</label>
                <input name="title" className="input" defaultValue={formJob.title} placeholder="Welder / Fabricator" required />
              </div>
              <div>
                <label className="label">Job description</label>
                <textarea name="description" className="input min-h-24" defaultValue={formJob.description} placeholder="Describe duties, working hours, and requirements." required />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Category</label>
                  <select name="category" className="input" defaultValue={formJob.category}>
                    {JOB_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Employment type</label>
                  <select name="employmentType" className="input" defaultValue={formJob.employmentType}>
                    {EMPLOYMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Minimum salary (₱ / month)</label>
                  <input name="salaryMin" type="number" min={0} className="input" defaultValue={formJob.salaryMin} />
                </div>
                <div>
                  <label className="label">Maximum salary (₱ / month)</label>
                  <input name="salaryMax" type="number" min={0} className="input" defaultValue={formJob.salaryMax} />
                </div>
                <div>
                  <label className="label">Barangay</label>
                  <select name="barangay" className="input" defaultValue={formJob.barangay}>
                    {BARANGAYS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Available slots</label>
                  <input name="slots" type="number" min={1} className="input" defaultValue={formJob.slots} />
                </div>
                <div>
                  <label className="label">Minimum education</label>
                  <select name="minEducation" className="input" defaultValue={formJob.minEducation}>
                    {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Experience level</label>
                  <select name="experienceLevel" className="input" defaultValue={formJob.experienceLevel}>
                    {EXPERIENCE_LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Required skills (drives applicant ranking)</label>
                <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 p-2">
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_OPTIONS.map((skill) => (
                      <label
                        key={skill}
                        className="group inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 has-checked:border-gold-500 has-checked:bg-gold-50 has-checked:text-gold-800"
                      >
                        <input
                          type="checkbox"
                          name="skills"
                          value={skill}
                          defaultChecked={formJob.requiredSkills?.includes(skill)}
                          className="h-3 w-3 accent-gold-600"
                        />
                        {skill}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-primary">
                  <Check className="h-4 w-4" /> {editing ? "Save changes" : "Publish vacancy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} />}

      <p className="mt-6 flex items-center gap-1.5 text-xs text-slate-400">
        <CalendarDays className="h-3.5 w-3.5" /> Posts stay visible until you close them or all slots are filled.
      </p>
    </div>
  );
}
