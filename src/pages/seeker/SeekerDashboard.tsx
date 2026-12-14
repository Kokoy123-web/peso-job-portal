import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  FileText,
  MapPin,
  Sparkles,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { useStore, publicJobs, employerById } from "../../lib/store";
import { MatchBadge, StatCard, StatusBadge } from "../../components/ui";
import { Stepper } from "../../components/Stepper";
import { skillsMatchScore } from "../../lib/matching";
import { relativeTime } from "../../lib/store";
import { PROGRAM_STATUS_FLOW, PROGRAM_STATUS_LABEL } from "../../lib/types";

export function profileCompleteness(profile?: {
  bio: string;
  education: unknown[];
  experience: unknown[];
  skills: string[];
  certifications: string[];
  birthDate: string;
}): number {
  if (!profile) return 0;
  const checks = [
    profile.bio.trim().length > 10,
    profile.birthDate !== "",
    profile.education.length > 0,
    profile.skills.length >= 3,
    profile.certifications.length > 0,
    profile.experience.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export default function SeekerDashboard() {
  const { db, currentUser, currentSeekerProfile } = useStore();
  if (!currentUser) return null;
  const myApps = db.applications.filter((a) => a.seekerId === currentUser.id);
  const programApps = db.programApplications
    .filter((pa) => pa.seekerId === currentUser.id)
    .sort((a, b) => b.submittedAt - a.submittedAt);
  const skills = currentSeekerProfile?.skills ?? [];
  const completeness = profileCompleteness(currentSeekerProfile);

  const recommended = publicJobs(db)
    .map((job) => ({ job, score: skillsMatchScore(skills, job.requiredSkills) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-blue-950 p-5 text-white sm:p-6">
        <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_85%_0%,#1e3a8a_0%,#0f2050_60%,#0b1836_100%)]" />
        <div className="hero-grid absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-gold-300 uppercase">
              Kumusta, {currentUser.name.split(" ")[0]}!
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              Your next local job starts here.
            </h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/60">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> Brgy. {currentUser.barangay}, Bunawan
              </span>
              <span className="inline-flex items-center gap-1">
                <BadgeCheck className="h-3.5 w-3.5 text-gold-300" /> {skills.length} skills on profile
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/seeker/jobs" className="btn-gold">
              <Sparkles className="h-4 w-4" /> Find matched jobs
            </Link>
            <Link to="/seeker/resume" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10">
              <FileText className="h-4 w-4" /> Print resume
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Applications" value={myApps.length} hint="All submitted" icon={Briefcase} />
        <StatCard
          label="Shortlisted"
          value={myApps.filter((a) => ["shortlisted", "interview"].includes(a.status)).length}
          hint="Under employer review"
          icon={CheckCircle2}
          tone="amber"
        />
        <StatCard
          label="Interviews"
          value={myApps.filter((a) => a.status === "interview").length}
          hint="Scheduled by employers"
          icon={CalendarDays}
          tone="navy"
        />
        <StatCard
          label="Profile strength"
          value={`${completeness}%`}
          hint={completeness < 100 ? "Complete it to rank higher" : "Fully complete"}
          icon={TrendingUp}
          tone="gold"
        />
      </div>

      {completeness < 100 && (
        <div className="card-pad flex flex-col gap-3 border-amber-200 bg-amber-50 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <UserRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-bold text-amber-900">Your PESO profile is {completeness}% complete</p>
              <p className="text-xs text-amber-800">
                Add your education, certifications, and at least 3 skills so employers can match you.
              </p>
              <div className="mt-2 h-1.5 w-56 overflow-hidden rounded-full bg-amber-200">
                <div className="h-full rounded-full bg-amber-500" style={{ width: `${completeness}%` }} />
              </div>
            </div>
          </div>
          <Link to="/seeker/profile" className="btn-primary shrink-0 text-xs">
            Complete profile <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {programApps.length > 0 && (
        <section className="card-pad">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-navy-900">Program application progress</h3>
              <p className="text-xs text-slate-500">Track your LGU/DOLE program applications in real time.</p>
            </div>
            <Link to="/seeker/programs" className="text-xs font-bold text-navy-700 hover:underline">
              View programs
            </Link>
          </div>
          <div className="mt-3 space-y-4">
            {programApps.map((pa) => {
              const program = db.programs.find((p) => p.id === pa.programId);
              const rejected = pa.status === "rejected";
              const stepIndex = rejected
                ? 1
                : PROGRAM_STATUS_FLOW.indexOf(pa.status as (typeof PROGRAM_STATUS_FLOW)[number]);
              return (
                <div key={pa.id}>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-navy-900">
                      {program?.name ?? "Program"}
                    </p>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {PROGRAM_STATUS_LABEL[pa.status]}
                    </span>
                  </div>
                  <Stepper
                    compact
                    steps={PROGRAM_STATUS_FLOW.map((s) => PROGRAM_STATUS_LABEL[s])}
                    current={stepIndex}
                    rejected={rejected}
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">Jobs that fit your skills</h3>
              <p className="text-xs text-slate-500">Ranked by skills match with your profile.</p>
            </div>
            <Link to="/seeker/jobs" className="text-xs font-bold text-navy-700 hover:underline">
              See all
            </Link>
          </div>
          <div className="space-y-2">
            {recommended.length === 0 && (
              <p className="card-pad text-sm text-slate-500">No open verified jobs right now. Check back soon.</p>
            )}
            {recommended.map(({ job, score }) => {
              const employer = employerById(db, job.employerId);
              return (
                <Link
                  key={job.id}
                  to="/seeker/jobs"
                  className="card flex items-center gap-3 p-4 transition hover:border-navy-200 hover:shadow-md"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-50 text-xs font-extrabold text-navy-700">
                    {(employer?.companyName ?? "P").slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-navy-900">{job.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      {employer?.companyName} · Brgy. {job.barangay} · {job.employmentType}
                    </p>
                  </div>
                  <MatchBadge score={score} />
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-end justify-between">
            <h3 className="text-base font-bold text-navy-900">Recent applications</h3>
            <Link to="/seeker/applications" className="text-xs font-bold text-navy-700 hover:underline">
              Tracker
            </Link>
          </div>
          <div className="card divide-y divide-slate-100">
            {myApps.slice(-4).reverse().map((a) => {
              const job = db.jobs.find((j) => j.id === a.jobId);
              return (
                <div key={a.id} className="flex items-center justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">{job?.title ?? "Job removed"}</p>
                    <p className="text-[11px] text-slate-500">Applied {relativeTime(a.appliedAt)}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              );
            })}
            {myApps.length === 0 && (
              <p className="p-4 text-sm text-slate-500">No applications yet.</p>
            )}
          </div>

          <div className="card mt-4 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm font-bold text-navy-900">PESO advisories</h3>
              <Link to="/announcements" className="text-[11px] font-bold text-navy-700 hover:underline">
                View
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {db.announcements.slice(0, 3).map((a) => (
                <div key={a.id} className="px-4 py-3">
                  <p className="line-clamp-2 text-xs font-semibold text-navy-900">{a.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{a.eventDate} · {a.location}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
