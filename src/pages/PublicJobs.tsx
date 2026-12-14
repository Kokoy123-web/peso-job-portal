import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Briefcase, Filter, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Brand } from "../components/AppShell";
import { JobCard } from "../components/JobCard";
import { EmptyState } from "../components/ui";
import { employerById, publicJobs, useStore } from "../lib/store";
import { BARANGAYS } from "../lib/demoData";
import { skillsMatchScore } from "../lib/matching";
import { EMPLOYMENT_TYPES, JOB_CATEGORIES } from "../lib/types";

export default function PublicJobs() {
  const { db, currentUser, currentSeekerProfile } = useStore();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [barangay, setBarangay] = useState(params.get("barangay") ?? "");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const jobs = useMemo(() => {
    const term = q.trim().toLowerCase();
    return publicJobs(db).filter((job) => {
      const employer = employerById(db, job.employerId);
      const haystack = [job.title, job.description, job.category, employer?.companyName ?? "", ...job.requiredSkills]
        .join(" ")
        .toLowerCase();
      if (term && !haystack.includes(term)) return false;
      if (barangay && job.barangay !== barangay) return false;
      if (category && job.category !== category) return false;
      if (type && job.employmentType !== type) return false;
      return true;
    });
  }, [db, q, barangay, category, type]);

  const seekerSkills = currentSeekerProfile?.skills ?? [];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Brand />
          <div className="flex items-center gap-2">
            {currentUser ? (
              <Link to={currentUser.role === "job_seeker" ? "/seeker/jobs" : "/dashboard"} className="btn-primary">
                My workspace <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/signin" className="btn-ghost">Sign in</Link>
                <Link to="/signin?mode=register" className="btn-primary">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="bg-blue-950">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Verified local job vacancies
          </h1>
          <p className="mt-1.5 text-sm text-white/60">
            {jobs.length} open position{jobs.length === 1 ? "" : "s"} from PESO-verified employers in Bunawan.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <div className="flex min-w-[14rem] flex-1 items-center gap-2 rounded-xl bg-white px-3.5 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search job title, company, or skill"
                className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none"
              />
              {q && (
                <button onClick={() => setQ("")} aria-label="Clear search">
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              )}
            </div>
            <select value={barangay} onChange={(e) => setBarangay(e.target.value)} className="rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700">
              <option value="">All barangays</option>
              {BARANGAYS.map((b) => (<option key={b} value={b}>Brgy. {b}</option>))}
            </select>
            <button onClick={() => setShowFilters((v) => !v)} className="btn bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>
          {showFilters && (
            <div className="mt-3 grid gap-2 rounded-xl border border-white/10 bg-white/5 p-3 sm:grid-cols-2 lg:grid-cols-3">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input !border-white/20 !bg-white">
                <option value="">All categories</option>
                {JOB_CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <select value={type} onChange={(e) => setType(e.target.value)} className="input !border-white/20 !bg-white">
                <option value="">All employment types</option>
                {EMPLOYMENT_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
              <button
                onClick={() => { setBarangay(""); setCategory(""); setType(""); setQ(""); }}
                className="btn-ghost"
              >
                <Filter className="h-4 w-4" /> Reset filters
              </button>
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!currentUser && (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-emerald-900">
              <span className="font-bold">See your skills match.</span> Create a free PESO profile to
              compare your skills with every vacancy and apply in one click.
            </p>
            <Link to="/signin?mode=register&role=job_seeker" className="btn-emerald shrink-0 text-xs">
              Create profile <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
        {jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No vacancies match your filters"
            description="Try a different barangay, category, or search term. New PESO-verified jobs are posted every week."
            action={<button onClick={() => { setQ(""); setBarangay(""); setCategory(""); setType(""); }} className="btn-primary">Clear filters</button>}
          />
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">
                Showing {jobs.length} job{jobs.length === 1 ? "" : "s"} · Municipality of Bunawan
              </p>
              <p className="hidden items-center gap-1 text-xs text-slate-500 sm:flex">
                <MapPin className="h-3.5 w-3.5" /> Agusan del Sur
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  employer={employerById(db, job.employerId)}
                  score={seekerSkills.length ? skillsMatchScore(seekerSkills, job.requiredSkills) : undefined}
                />
              ))}
            </div>
            {!currentUser && (
              <div className="mt-8 rounded-2xl bg-navy-900 p-6 text-center text-white sm:p-8">
                <h2 className="text-xl font-extrabold">Ready to apply?</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-white/70">
                  Sign in with your PESO account to apply with your built-in resume and follow your
                  application status.
                </p>
                <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                  <Link to="/signin?role=job_seeker" className="btn-emerald">Sign in as job seeker</Link>
                  <Link to="/signin?mode=register&role=job_seeker" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10">
                    Register free
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
