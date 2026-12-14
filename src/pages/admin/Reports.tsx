import { useMemo, useState } from "react";
import {
  Briefcase,
  Download,
  FileBarChart,
  MapPin,
  Printer,
  Send,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { downloadCsv, useStore } from "../../lib/store";
import { PageHeader, StatCard } from "../../components/ui";
import { BARANGAYS, MUNICIPALITY, PROVINCE } from "../../lib/demoData";
import { PROGRAM_STATUS_LABEL, type ProgramAppStatus } from "../../lib/types";
import { EMPLOYMENT_STATUSES } from "../../lib/demoData";
import { cn } from "../../lib/cn";

const PROGRAM_STATUSES: ProgramAppStatus[] = [
  "submitted",
  "verification",
  "approved",
  "payout",
  "completed",
  "rejected",
];

export default function Reports() {
  const { db, advanceProgramApplication } = useStore();
  const [barangay, setBarangay] = useState("all");
  const [employment, setEmployment] = useState("all");

  const seekers = db.users.filter((u) => u.role === "job_seeker");
  const employers = db.employerProfiles;
  const openJobs = db.jobs.filter((j) => j.status === "open");
  const hired = db.applications.filter((a) => a.status === "hired");
  const placementRate = db.applications.length
    ? Math.round((hired.length / db.applications.length) * 100)
    : 0;

  // In-demand skills across open vacancies
  const skillCounts = new Map<string, number>();
  openJobs.forEach((j) => j.requiredSkills.forEach((s) => skillCounts.set(s, (skillCounts.get(s) ?? 0) + 1)));
  const topSkills = [...skillCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  // Program beneficiaries by program
  const beneficiaries = db.programs.map((p) => ({
    program: p,
    count: db.programApplications.filter((pa) => pa.programId === p.id).length,
  }));

  // Barangay-level rows
  const barangayRows = useMemo(() => {
    const names = [...new Set([...BARANGAYS, ...seekers.map((s) => s.barangay)])].filter(Boolean);
    return names
      .map((name) => {
        const residents = seekers.filter((s) => s.barangay === name);
        const residentIds = new Set(residents.map((r) => r.id));
        const profiles = db.seekerProfiles.filter((p) => residentIds.has(p.userId));
        const hiredCount = hired.filter((a) => residentIds.has(a.seekerId)).length;
        const beneficiariesCount = db.programApplications.filter((pa) =>
          residentIds.has(pa.seekerId),
        ).length;
        const male = profiles.filter((p) => p.sex === "Male").length;
        const female = profiles.filter((p) => p.sex === "Female").length;
        const employed = profiles.filter((p) => p.employmentStatus?.includes("Employed")).length;
        const unemployed = profiles.filter((p) => p.employmentStatus === "Unemployed").length;
        return {
          name,
          total: residents.length,
          male,
          female,
          employed,
          unemployed,
          hired: hiredCount,
          beneficiaries: beneficiariesCount,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [db, seekers.length]);

  const visibleRows =
    barangay === "all" ? barangayRows : barangayRows.filter((r) => r.name === barangay);

  const filteredSeekers = seekers.filter((s) => {
    if (barangay !== "all" && s.barangay !== barangay) return false;
    if (employment === "all") return true;
    const profile = db.seekerProfiles.find((p) => p.userId === s.id);
    return profile?.employmentStatus === employment;
  });

  function exportCsv() {
    const month = new Date().toLocaleDateString("en-PH", { month: "long", year: "numeric" });
    downloadCsv(`dole-accomplishment-${month.replace(/\s+/g, "-").toLowerCase()}.csv`, [
      ["DOLE Accomplishment Summary"],
      ["Municipality", MUNICIPALITY],
      ["Province", PROVINCE],
      ["Reporting period", month],
      ["Generated", new Date().toISOString()],
      [],
      ["SUMMARY METRICS"],
      ["Registered job seekers", seekers.length],
      ["Registered employers", employers.length],
      ["Verified employers", employers.filter((e) => e.verificationStatus === "verified").length],
      ["Active vacancies", openJobs.length],
      ["Applications received", db.applications.length],
      ["Referrals issued", db.referrals.length],
      ["Placements (hired)", hired.length],
      ["Placement rate (%)", placementRate],
      [],
      ["PROGRAM BENEFICIARIES"],
      ...beneficiaries.map((b) => [b.program.name, b.count]),
      [],
      ["IN-DEMAND SKILLS"],
      ...topSkills.map(([skill, count]) => [skill, count]),
      [],
      ["BARANGAY LABOR PROFILE"],
      ["Barangay", "Job seekers", "Male", "Female", "Employed", "Unemployed", "Hired", "Program beneficiaries"],
      ...barangayRows.map((r) => [r.name, r.total, r.male, r.female, r.employed, r.unemployed, r.hired, r.beneficiaries]),
    ]);
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="DOLE reports & barangay analytics"
          subtitle={`${MUNICIPALITY} · accomplishment summaries and labor data`}
          actions={
            <>
              <button onClick={exportCsv} className="btn-ghost">
                <Download className="h-4 w-4" /> Export CSV
              </button>
              <button onClick={() => window.print()} className="btn-primary">
                <Printer className="h-4 w-4" /> Download PDF
              </button>
            </>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Job seekers" value={seekers.length} hint="Registered residents" icon={Users} />
          <StatCard label="Placements" value={hired.length} hint={`${placementRate}% placement rate`} icon={UserCheck} tone="gold" />
          <StatCard label="Referrals issued" value={db.referrals.length} hint="With QR verification" icon={FileBarChart} tone="navy" />
          <StatCard label="Program beneficiaries" value={db.programApplications.length} hint="Across all programs" icon={Briefcase} tone="amber" />
        </div>

        {/* Barangay analytics */}
        <section className="card-pad">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                <MapPin className="h-4 w-4 text-slate-400" /> Barangay-level labor analytics
              </h3>
              <p className="text-xs text-slate-500">Filter demographics, employment status, and program reach.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={barangay} onChange={(e) => setBarangay(e.target.value)} className="input sm:max-w-48">
                <option value="all">All barangays</option>
                {barangayRows.map((r) => (
                  <option key={r.name} value={r.name}>{r.name}</option>
                ))}
              </select>
              <select value={employment} onChange={(e) => setEmployment(e.target.value)} className="input sm:max-w-52">
                <option value="all">All employment statuses</option>
                {EMPLOYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <MiniStat label="Matching residents" value={filteredSeekers.length} />
            <MiniStat label="Male / Female" value={`${visibleRows.reduce((n, r) => n + r.male, 0)} / ${visibleRows.reduce((n, r) => n + r.female, 0)}`} />
            <MiniStat label="Program beneficiaries" value={visibleRows.reduce((n, r) => n + r.beneficiaries, 0)} />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] tracking-wide text-slate-400 uppercase">
                  <th className="py-2 pr-3 font-bold">Barangay</th>
                  <th className="px-3 py-2 font-bold">Job seekers</th>
                  <th className="px-3 py-2 font-bold">Male</th>
                  <th className="px-3 py-2 font-bold">Female</th>
                  <th className="px-3 py-2 font-bold">Employed</th>
                  <th className="px-3 py-2 font-bold">Unemployed</th>
                  <th className="px-3 py-2 font-bold">Hired</th>
                  <th className="px-3 py-2 font-bold">Beneficiaries</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map((r) => (
                  <tr key={r.name} className="text-slate-600">
                    <td className="py-2 pr-3 font-semibold text-navy-900">{r.name}</td>
                    <td className="px-3 py-2">{r.total}</td>
                    <td className="px-3 py-2">{r.male}</td>
                    <td className="px-3 py-2">{r.female}</td>
                    <td className="px-3 py-2">{r.employed}</td>
                    <td className="px-3 py-2">{r.unemployed}</td>
                    <td className="px-3 py-2 font-semibold text-gold-700">{r.hired}</td>
                    <td className="px-3 py-2">{r.beneficiaries}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Beneficiaries + skills */}
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="card-pad">
            <h3 className="text-sm font-bold text-navy-900">Program beneficiaries</h3>
            <p className="text-xs text-slate-500">Applicants per LGU/DOLE program</p>
            <div className="mt-3 space-y-2.5">
              {beneficiaries.map(({ program, count }) => {
                const max = Math.max(1, ...beneficiaries.map((b) => b.count));
                return (
                  <div key={program.id} className="flex items-center gap-3">
                    <span className="w-44 shrink-0 truncate text-xs font-medium text-slate-600">
                      {program.name.split(" (")[0]}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-navy-600" style={{ width: `${(count / max) * 100}%` }} />
                    </div>
                    <span className="w-6 text-right text-xs font-bold text-navy-800">{count}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card-pad">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
              <TrendingUp className="h-4 w-4 text-gold-500" /> In-demand skills
            </h3>
            <p className="text-xs text-slate-500">Required skills across open vacancies</p>
            <div className="mt-3 space-y-2">
              {topSkills.map(([skill, count]) => (
                <div key={skill} className="flex items-center gap-2 text-xs">
                  <span className="flex-1 truncate text-slate-600">{skill}</span>
                  <span className="font-bold text-navy-800">{count}</span>
                </div>
              ))}
              {topSkills.length === 0 && <p className="text-xs text-slate-500">No open vacancies yet.</p>}
            </div>
          </section>
        </div>

        {/* Program application management */}
        <section className="card-pad">
          <h3 className="text-sm font-bold text-navy-900">Program application tracker</h3>
          <p className="text-xs text-slate-500">Move applicants through Submitted → Verification → Approved → Payout.</p>
          <div className="mt-3 space-y-2">
            {db.programApplications.map((pa) => {
              const program = db.programs.find((p) => p.id === pa.programId);
              const applicant = db.users.find((u) => u.id === pa.seekerId);
              return (
                <div key={pa.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-navy-900">
                      {applicant?.name ?? "Applicant"} · {program?.name.split(" (")[0]}
                    </p>
                    <p className="text-[11px] text-slate-500">Brgy. {applicant?.barangay ?? "—"}</p>
                  </div>
                  <select
                    value={pa.status}
                    onChange={(e) => advanceProgramApplication(pa.id, e.target.value as ProgramAppStatus)}
                    className="input max-w-56 text-xs"
                  >
                    {PROGRAM_STATUSES.map((s) => (
                      <option key={s} value={s}>{PROGRAM_STATUS_LABEL[s]}</option>
                    ))}
                  </select>
                </div>
              );
            })}
            {db.programApplications.length === 0 && (
              <p className="text-xs text-slate-500">No program applications yet.</p>
            )}
          </div>
        </section>

        {/* SMS outbox */}
        <section className="card-pad">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
            <Send className="h-4 w-4 text-slate-400" /> SMS notification log
          </h3>
          <p className="text-xs text-slate-500">
            Demo outbox. Connect a provider in production to send real texts.
          </p>
          <div className="mt-3 space-y-1.5">
            {db.smsOutbox.length === 0 && (
              <p className="text-xs text-slate-500">No SMS queued yet. Status changes fill this log.</p>
            )}
            {[...db.smsOutbox].reverse().slice(0, 12).map((sms) => {
              const user = db.users.find((u) => u.id === sms.userId);
              return (
                <div key={sms.id} className="rounded-lg border border-slate-100 px-3 py-2">
                  <p className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>{user?.name ?? sms.userId} · {sms.phone}</span>
                    <span className={cn("badge", sms.status === "sent" ? "bg-gold-50 text-gold-700" : "bg-amber-50 text-amber-700")}>
                      {sms.status}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{sms.message}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Printable DOLE report */}
      <div className="hidden print:block">
        <div className="mx-auto max-w-[210mm] p-2 text-slate-800">
          <div className="flex items-center justify-between border-b-2 border-navy-900 pb-2">
            <div>
              <p className="text-[9px] tracking-wide text-slate-500 uppercase">
                Republic of the Philippines · Department of Labor and Employment
              </p>
              <p className="text-base font-extrabold text-navy-900">DOLE ACCOMPLISHMENT SUMMARY</p>
              <p className="text-[10px] text-slate-600">
                {MUNICIPALITY}, {PROVINCE}
              </p>
            </div>
            <div className="text-right text-[10px] text-slate-600">
              <p>Period: {new Date().toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</p>
              <p>Generated: {new Date().toLocaleDateString("en-PH")}</p>
            </div>
          </div>

          <h2 className="mt-3 text-[11px] font-bold tracking-wide text-navy-900 uppercase">Summary</h2>
          <table className="mt-1 w-full text-left text-[10px]">
            <tbody className="divide-y divide-slate-200">
              <Row label="Registered job seekers" value={seekers.length} />
              <Row label="Registered employers" value={employers.length} />
              <Row label="Verified employers" value={employers.filter((e) => e.verificationStatus === "verified").length} />
              <Row label="Active vacancies" value={openJobs.length} />
              <Row label="Applications received" value={db.applications.length} />
              <Row label="Referrals issued" value={db.referrals.length} />
              <Row label="Placements (hired)" value={hired.length} />
              <Row label="Placement rate" value={`${placementRate}%`} />
            </tbody>
          </table>

          <h2 className="mt-3 text-[11px] font-bold tracking-wide text-navy-900 uppercase">Program beneficiaries</h2>
          <table className="mt-1 w-full text-left text-[10px]">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1 font-bold">Program</th>
                <th className="py-1 text-right font-bold">Beneficiaries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {beneficiaries.map((b) => (
                <tr key={b.program.id}>
                  <td className="py-1">{b.program.name}</td>
                  <td
                    className="py-1 text-right"
                  >{b.count}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="mt-3 text-[11px] font-bold tracking-wide text-navy-900 uppercase">In-demand skills</h2>
          <p className="mt-1 text-[10px] text-slate-600">
            {topSkills.map(([skill, count]) => `${skill} (${count})`).join(", ") || "None recorded"}
          </p>

          <h2 className="mt-3 text-[11px] font-bold tracking-wide text-navy-900 uppercase">Barangay labor profile</h2>
          <table className="mt-1 w-full text-left text-[9px]">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1 font-bold">Barangay</th>
                <th className="py-1 text-right font-bold">Seekers</th>
                <th className="py-1 text-right font-bold">Hired</th>
                <th className="py-1 text-right font-bold">Beneficiaries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {barangayRows.map((r) => (
                <tr key={r.name}>
                  <td className="py-0.5">{r.name}</td>
                  <td className="py-0.5 text-right">{r.total}</td>
                  <td className="py-0.5 text-right">{r.hired}</td>
                  <td className="py-0.5 text-right">{r.beneficiaries}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 flex justify-between text-[9px] text-slate-600">
            <div>
              <p className="mt-8 w-44 border-t border-slate-400 pt-1">PESO Manager</p>
            </div>
            <div>
              <p className="mt-8 w-44 border-t border-slate-400 pt-1">Municipal Mayor</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">{label}</p>
      <p className="text-lg font-extrabold text-navy-900">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <tr>
      <td className="py-0.5">{label}</td>
      <td className="py-0.5 text-right font-semibold">{value}</td>
    </tr>
  );
}
