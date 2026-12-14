import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Download,
  FileBarChart,
  MapPin,
  ShieldCheck,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { downloadCsv, formatDate, useStore } from "../../lib/store";
import { PageHeader, StatCard } from "../../components/ui";
import { MUNICIPALITY } from "../../lib/demoData";

export default function AdminDashboard() {
  const { db, currentUser } = useStore();
  if (!currentUser) return null;

  const seekers = db.users.filter((u) => u.role === "job_seeker");
  const employers = db.employerProfiles;
  const pending = employers.filter((e) => e.verificationStatus === "pending");
  const openJobs = db.jobs.filter((j) => j.status === "open");
  const hired = db.applications.filter((a) => a.status === "hired");
  const avgRating = db.feedback.length
    ? db.feedback.reduce((n, f) => n + f.rating, 0) / db.feedback.length
    : 0;

  // Top in-demand skills across open vacancies
  const skillCounts = new Map<string, number>();
  openJobs.forEach((j) => j.requiredSkills.forEach((s) => skillCounts.set(s, (skillCounts.get(s) ?? 0) + 1)));
  const topSkills = [...skillCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxSkill = topSkills[0]?.[1] ?? 1;

  // Hires per barangay
  const hiresByBarangay = new Map<string, number>();
  hired.forEach((a) => {
    const user = db.users.find((u) => u.id === a.seekerId);
    if (user) hiresByBarangay.set(user.barangay, (hiresByBarangay.get(user.barangay) ?? 0) + 1);
  });
  const barangayRows = [...hiresByBarangay.entries()].sort((a, b) => b[1] - a[1]);

  // Applications by status
  const byStatus = db.applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] ?? 0) + 1;
    return acc;
  }, {});

  function exportMonthlyReport() {
    const month = new Date().toLocaleDateString("en-PH", { month: "long", year: "numeric" });
    downloadCsv(`peso-employment-report-${month.replace(/\s+/g, "-").toLowerCase()}.csv`, [
      ["PESO Monthly Employment Report"],
      ["Municipality", MUNICIPALITY],
      ["Province", "Agusan del Sur"],
      ["Reporting period", month],
      ["Generated", new Date().toISOString()],
      [],
      ["SUMMARY METRICS"],
      ["Registered job seekers", seekers.length],
      ["Registered employers", employers.length],
      ["Verified employers", employers.filter((e) => e.verificationStatus === "verified").length],
      ["Pending verification", pending.length],
      ["Active job vacancies", openJobs.length],
      ["Total applications", db.applications.length],
      ["Total hired residents", hired.length],
      [],
      ["APPLICATIONS BY STATUS"],
      ...Object.entries(byStatus).map(([status, count]) => [status, count]),
      [],
      ["TOP IN-DEMAND SKILLS"],
      ...topSkills.map(([skill, count]) => [skill, count]),
      [],
      ["HIRES BY BARANGAY"],
      ...barangayRows.map(([brgy, count]) => [brgy, count]),
      [],
      ["VERIFIED EMPLOYERS"],
      ["Business name", "Industry", "Barangay", "Status", "Jobs posted"],
      ...employers.map((e) => [
        e.companyName,
        e.industry,
        e.barangay,
        e.verificationStatus,
        db.jobs.filter((j) => j.employerId === e.userId).length,
      ]),
    ]);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="LGU employment analytics"
        subtitle={`${MUNICIPALITY} · real-time PESO monitoring`}
        actions={
          <>
            <button onClick={exportMonthlyReport} className="btn-ghost">
              <Download className="h-4 w-4" /> Export monthly report (CSV)
            </button>
            <Link to="/admin/verification" className="btn-primary">
              <ShieldCheck className="h-4 w-4" /> Verification queue
              {pending.length > 0 && <span className="ml-1 rounded-full bg-white px-1.5 text-[10px] text-navy-800">{pending.length}</span>}
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered job seekers" value={seekers.length} hint="All barangays" icon={Users} />
        <StatCard label="Active vacancies" value={openJobs.length} hint={`${db.jobs.length} total posts`} icon={Briefcase} tone="navy" />
        <StatCard label="Employers verified" value={employers.filter((e) => e.verificationStatus === "verified").length} hint={`${pending.length} pending review`} icon={Building2} tone="amber" />
        <StatCard label="Residents hired" value={hired.length} hint="Confirmed placements" icon={UserCheck} tone="gold" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/admin/reports"
          className="card flex items-center gap-3 p-4 transition hover:border-navy-200 hover:shadow-md"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700">
            <FileBarChart className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-navy-900">DOLE reports & barangay analytics</span>
            <span className="block text-xs text-slate-500">Export PDF/CSV accomplishment summaries.</span>
          </span>
        </Link>
        <Link
          to="/admin/satisfaction"
          className="card flex items-center gap-3 p-4 transition hover:border-navy-200 hover:shadow-md"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
            <Star className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-navy-900">Customer satisfaction (ARTA)</span>
            <span className="block text-xs text-slate-500">
              {db.feedback.length ? `${avgRating.toFixed(2)} of 5 · ${db.feedback.length} responses` : "No responses yet"}
            </span>
          </span>
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card-pad lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-navy-900">Top in-demand skills</h3>
              <p className="text-xs text-slate-500">Required skills across open vacancies</p>
            </div>
            <TrendingUp className="h-4 w-4 text-gold-500" />
          </div>
          <div className="mt-4 space-y-2.5">
            {topSkills.map(([skill, count]) => (
              <div key={skill} className="flex items-center gap-3">
                <span className="w-40 shrink-0 truncate text-xs font-medium text-slate-600">{skill}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-navy-600" style={{ width: `${(count / maxSkill) * 100}%` }} />
                </div>
                <span className="w-8 shrink-0 text-right text-xs font-bold text-navy-800">{count}</span>
              </div>
            ))}
            {topSkills.length === 0 && <p className="text-sm text-slate-500">No open vacancies yet.</p>}
          </div>
        </div>

        <div className="card-pad">
          <h3 className="text-sm font-bold text-navy-900">Applications by status</h3>
          <div className="mt-3 space-y-2">
            {(["pending", "reviewed", "shortlisted", "interview", "hired", "rejected"] as const).map((s) => (
              <div key={s} className="flex items-center justify-between text-xs">
                <span className="capitalize text-slate-600">{s === "interview" ? "For interview" : s}</span>
                <span className="font-bold text-navy-900">{byStatus[s] ?? 0}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-gold-50 p-3 text-xs text-gold-900">
            <p className="flex items-center gap-1.5 font-bold"><BadgeCheck className="h-4 w-4" /> Placement rate</p>
            <p className="mt-1">
              {db.applications.length
                ? `${Math.round((hired.length / db.applications.length) * 100)}% of applications ended in a hire.`
                : "No applications yet."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-pad">
          <h3 className="text-sm font-bold text-navy-900">Hires by barangay</h3>
          <p className="text-xs text-slate-500">Where hired residents live</p>
          <div className="mt-3 space-y-2">
            {barangayRows.map(([brgy, count]) => (
              <div key={brgy} className="flex items-center gap-2 text-xs">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span className="flex-1 text-slate-600">{brgy}</span>
                <span className="font-bold text-gold-700">{count} hired</span>
              </div>
            ))}
            {barangayRows.length === 0 && <p className="text-xs text-slate-500">No hires recorded yet.</p>}
          </div>
        </div>

        <div className="card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">Recent activity</h3>
            <Link to="/admin/jobs" className="text-[11px] font-bold text-navy-700 hover:underline">All vacancies</Link>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {[...db.jobs].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map((j) => {
              const emp = db.employerProfiles.find((e) => e.userId === j.employerId);
              return (
                <div key={j.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-navy-900">{j.title}</p>
                    <p className="truncate text-[11px] text-slate-500">{emp?.companyName} · {formatDate(j.createdAt)}</p>
                  </div>
                  <span className={j.status === "open" ? "badge bg-gold-50 text-gold-700" : "badge bg-slate-100 text-slate-500"}>
                    {j.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
