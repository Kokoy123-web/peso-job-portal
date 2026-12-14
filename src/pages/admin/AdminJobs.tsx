import { useState } from "react";
import { BadgeCheck, Briefcase, Download, MapPin, Search, ShieldAlert } from "lucide-react";
import { downloadCsv, formatDate, useStore } from "../../lib/store";
import { PageHeader, Toast } from "../../components/ui";
import { peso } from "../../lib/matching";
import { cn } from "../../lib/cn";

export default function AdminJobs() {
  const { db, closeJob, reopenJob } = useStore();
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");

  const rows = db.jobs
    .filter((j) => {
      const emp = db.employerProfiles.find((e) => e.userId === j.employerId);
      return [j.title, j.category, j.barangay, emp?.companyName ?? ""].join(" ").toLowerCase().includes(q.toLowerCase());
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  function exportJobs() {
    downloadCsv("peso-job-vacancies.csv", [
      ["Job title", "Employer", "Verification", "Category", "Type", "Barangay", "Salary min", "Salary max", "Slots", "Status", "Applicants", "Posted"],
      ...rows.map((j) => {
        const emp = db.employerProfiles.find((e) => e.userId === j.employerId);
        return [
          j.title,
          emp?.companyName ?? "",
          emp?.verificationStatus ?? "",
          j.category,
          j.employmentType,
          j.barangay,
          j.salaryMin,
          j.salaryMax,
          j.slots,
          j.status,
          db.applications.filter((a) => a.jobId === j.id).length,
          new Date(j.createdAt).toISOString().slice(0, 10),
        ];
      }),
    ]);
    notify("Vacancy list exported.");
  }

  return (
    <div>
      <PageHeader
        title="All job vacancies"
        subtitle="Monitor posts across all employers in the municipality."
        actions={
          <button onClick={exportJobs} className="btn-ghost">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="card-pad mb-4">
        <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by job title, employer, or barangay"
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-2.5">Vacancy</th>
              <th className="px-4 py-2.5">Employer</th>
              <th className="px-4 py-2.5">Location</th>
              <th className="px-4 py-2.5">Salary</th>
              <th className="px-4 py-2.5">Applicants</th>
              <th className="px-4 py-2.5">Posted</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((j) => {
              const emp = db.employerProfiles.find((e) => e.userId === j.employerId);
              const apps = db.applications.filter((a) => a.jobId === j.id).length;
              return (
                <tr key={j.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{j.title}</p>
                    <p className="text-[11px] text-slate-500">{j.category} · {j.employmentType}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="flex items-center gap-1 text-xs font-medium text-slate-700">
                      {emp?.companyName}
                      {emp?.verificationStatus === "verified" && <BadgeCheck className="h-3.5 w-3.5 text-gold-500" />}
                    </p>
                    {emp?.verificationStatus !== "verified" && (
                      <p className="flex items-center gap-1 text-[10px] font-semibold text-amber-600">
                        <ShieldAlert className="h-3 w-3" /> {emp?.verificationStatus ?? "no profile"} — hidden from seekers
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {j.barangay}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{peso(j.salaryMin)}–{peso(j.salaryMax)}</td>
                  <td className="px-4 py-3 text-xs font-bold text-navy-800">{apps}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDate(j.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        if (j.status === "open") {
                          closeJob(j.id);
                          notify(`"${j.title}" closed.`);
                        } else {
                          reopenJob(j.id);
                          notify(`"${j.title}" reopened.`);
                        }
                      }}
                      className={cn(
                        "badge ring-1 transition hover:opacity-80",
                        j.status === "open"
                          ? "bg-gold-50 text-gold-700 ring-gold-200"
                          : "bg-slate-100 text-slate-500 ring-slate-200",
                      )}
                    >
                      <Briefcase className="h-3 w-3" /> {j.status === "open" ? "Open" : "Closed"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">No vacancies found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {toast && <Toast message={toast} />}
    </div>
  );
}
