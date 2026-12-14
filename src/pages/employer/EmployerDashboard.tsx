import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useStore } from "../../lib/store";
import { StatCard, StatusBadge, Avatar } from "../../components/ui";
import { rankScore } from "../../lib/matching";
import { formatDateTime, relativeTime } from "../../lib/store";

export default function EmployerDashboard() {
  const { db, currentUser, currentEmployerProfile } = useStore();
  if (!currentUser) return null;
  const company = currentEmployerProfile;
  const myJobs = db.jobs.filter((j) => j.employerId === currentUser.id);
  const myJobIds = new Set(myJobs.map((j) => j.id));
  const apps = db.applications.filter((a) => myJobIds.has(a.jobId));
  const interviewApps = apps.filter((a) => a.status === "interview");

  const ranked = apps
    .map((a) => {
      const job = myJobs.find((j) => j.id === a.jobId);
      const profile = db.seekerProfiles.find((p) => p.userId === a.seekerId);
      const user = db.users.find((u) => u.id === a.seekerId);
      return {
        app: a,
        job,
        user,
        score: job ? rankScore(profile, user?.barangay ?? "", job) : a.matchScore,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-blue-950 p-5 text-white sm:p-6">
        <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_85%_0%,#1e3a8a_0%,#0f2050_60%,#0b1836_100%)]" />
        <div className="hero-grid absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-gold-300 uppercase">Employer workspace</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {company?.companyName ?? currentUser.name}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/60">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Brgy. {company?.barangay ?? currentUser.barangay}</span>
              <span>{company?.industry}</span>
              <span className={company?.verificationStatus === "verified" ? "inline-flex items-center gap-1 text-gold-300" : "text-amber-300"}>
                <BadgeCheck className="h-3.5 w-3.5" />
                {company?.verificationStatus === "verified" ? "PESO verified" : `Verification ${company?.verificationStatus ?? "pending"}`}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/employer/jobs" className="btn-gold">
              <Plus className="h-4 w-4" /> Post a vacancy
            </Link>
            <Link to="/employer/applicants" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10">
              View applicants
            </Link>
          </div>
        </div>
      </section>

      {company?.verificationStatus !== "verified" && (
        <div className="card-pad flex flex-col gap-3 border-amber-200 bg-amber-50 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-bold text-amber-900">
                {company?.verificationStatus === "rejected"
                  ? "Your business verification was rejected"
                  : "Your business is waiting for PESO verification"}
              </p>
              <p className="text-xs text-amber-800">
                Vacancies are saved but stay hidden from job seekers until PESO approves your business permit.
              </p>
            </div>
          </div>
          <Link to="/employer/profile" className="btn-primary shrink-0 text-xs">
            Update permit details
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active vacancies" value={myJobs.filter((j) => j.status === "open").length} hint={`${myJobs.length} total posts`} icon={Briefcase} />
        <StatCard label="Total applicants" value={apps.length} hint="Across all jobs" icon={Users} tone="navy" />
        <StatCard label="For interview" value={interviewApps.length} hint="Scheduled this month" icon={CalendarClock} tone="amber" />
        <StatCard label="Hired" value={apps.filter((a) => a.status === "hired").length} hint="Confirmed hires" icon={CheckCircle2} tone="gold" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">Top ranked applicants</h3>
              <p className="text-xs text-slate-500">Skills 60% · Education 25% · Barangay proximity 15%</p>
            </div>
            <Link to="/employer/applicants" className="text-xs font-bold text-navy-700 hover:underline">See all</Link>
          </div>
          <div className="card divide-y divide-slate-100">
            {ranked.map(({ app, job, user, score }, i) => (
              <div key={app.id} className="flex items-center gap-3 p-3.5">
                <span className="w-5 shrink-0 text-xs font-bold text-slate-400">#{i + 1}</span>
                <Avatar name={user?.name ?? "Applicant"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy-900">{user?.name}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {job?.title} · Brgy. {user?.barangay} · {relativeTime(app.appliedAt)}
                  </p>
                </div>
                <div className="hidden w-24 sm:block">
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-gold-500" style={{ width: `${score}%` }} />
                  </div>
                  <p className="mt-0.5 text-right text-[10px] font-bold text-gold-700">{score}%</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
            {ranked.length === 0 && <p className="p-4 text-sm text-slate-500">No applicants yet.</p>}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-base font-bold text-navy-900">Interview schedule</h3>
          <div className="card divide-y divide-slate-100">
            {interviewApps.slice(0, 4).map((a) => {
              const user = db.users.find((u) => u.id === a.seekerId);
              const job = db.jobs.find((j) => j.id === a.jobId);
              return (
                <div key={a.id} className="p-3.5">
                  <p className="text-sm font-semibold text-navy-900">{user?.name}</p>
                  <p className="text-[11px] text-slate-500">{job?.title}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                    <Clock className="h-3.5 w-3.5" /> {formatDateTime(a.interviewDate)}
                  </p>
                </div>
              );
            })}
            {interviewApps.length === 0 && (
              <p className="p-4 text-sm text-slate-500">No interviews scheduled. Set a status to "For Interview" to schedule one.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
