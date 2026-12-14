import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Briefcase, CalendarClock, CheckCircle2, ShieldCheck } from "lucide-react";
import { formatDateTime, relativeTime, useStore } from "../lib/store";

interface Alert {
  id: string;
  icon: typeof Bell;
  title: string;
  body: string;
  to: string;
  tone: string;
}

export function NotificationBell() {
  const { db, currentUser } = useStore();
  const [open, setOpen] = useState(false);
  if (!currentUser) return null;

  const alerts: Alert[] = [];

  if (currentUser.role === "job_seeker") {
    const myApps = db.applications.filter((a) => a.seekerId === currentUser.id);
    myApps
      .filter((a) => a.status === "interview" && a.interviewDate)
      .forEach((a) => {
        const job = db.jobs.find((j) => j.id === a.jobId);
        alerts.push({
          id: `i-${a.id}`,
          icon: CalendarClock,
          title: "Interview scheduled",
          body: `${job?.title ?? "Vacancy"} · ${formatDateTime(a.interviewDate)}`,
          to: "/seeker/applications",
          tone: "bg-amber-50 text-amber-700",
        });
      });
    myApps
      .filter((a) => a.status === "shortlisted" || a.status === "hired")
      .forEach((a) => {
        const job = db.jobs.find((j) => j.id === a.jobId);
        alerts.push({
          id: `s-${a.id}`,
          icon: CheckCircle2,
          title: a.status === "hired" ? "You were hired" : "Shortlisted",
          body: job?.title ?? "Vacancy",
          to: "/seeker/applications",
          tone: "bg-gold-50 text-gold-700",
        });
      });
    const savedCount = db.savedJobs.filter((s) => s.seekerId === currentUser.id).length;
    if (savedCount > 0) {
      alerts.push({
        id: "saved",
        icon: Briefcase,
        title: `${savedCount} saved job${savedCount === 1 ? "" : "s"}`,
        body: "Review them before the slots close.",
        to: "/seeker/saved",
        tone: "bg-navy-50 text-navy-700",
      });
    }
  }

  if (currentUser.role === "employer") {
    const myJobIds = new Set(
      db.jobs.filter((j) => j.employerId === currentUser.id).map((j) => j.id),
    );
    const pending = db.applications.filter(
      (a) => myJobIds.has(a.jobId) && a.status === "pending",
    );
    if (pending.length > 0) {
      alerts.push({
        id: "pending",
        icon: Briefcase,
        title: `${pending.length} new applicant${pending.length === 1 ? "" : "s"}`,
        body: "Ranked by skills and barangay, ready for review.",
        to: "/employer/applicants",
        tone: "bg-navy-50 text-navy-700",
      });
    }
    const interviews = db.applications.filter(
      (a) => myJobIds.has(a.jobId) && a.status === "interview",
    );
    if (interviews.length > 0) {
      alerts.push({
        id: "interviews",
        icon: CalendarClock,
        title: `${interviews.length} interview${interviews.length === 1 ? "" : "s"} set`,
        body: "Check the schedule before the week ends.",
        to: "/employer/applicants",
        tone: "bg-amber-50 text-amber-700",
      });
    }
  }

  if (currentUser.role === "peso_admin") {
    const pending = db.employerProfiles.filter((e) => e.verificationStatus === "pending");
    if (pending.length > 0) {
      alerts.push({
        id: "verify",
        icon: ShieldCheck,
        title: `${pending.length} employer${pending.length === 1 ? "" : "s"} waiting`,
        body: "Business permits need a PESO review.",
        to: "/admin/verification",
        tone: "bg-amber-50 text-amber-700",
      });
    }
    const recent = db.jobs.filter((j) => Date.now() - j.createdAt < 7 * 86_400_000);
    if (recent.length > 0) {
      alerts.push({
        id: "recent-jobs",
        icon: Briefcase,
        title: `${recent.length} vacancies this week`,
        body: `Newest: ${recent[0].title} (${relativeTime(recent[0].createdAt)})`,
        to: "/admin/jobs",
        tone: "bg-navy-50 text-navy-700",
      });
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="h-4.5 w-4.5" />
        {alerts.length > 0 && (
          <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
            {alerts.length}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="border-b border-slate-100 px-4 py-2.5">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Notifications
              </p>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {alerts.length === 0 && (
                <p className="px-4 py-6 text-center text-xs text-slate-500">Nothing new today.</p>
              )}
              {alerts.map((a) => (
                <Link
                  key={a.id}
                  to={a.to}
                  onClick={() => setOpen(false)}
                  className="flex gap-2.5 border-b border-slate-50 px-3.5 py-3 last:border-0 hover:bg-slate-50"
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${a.tone}`}>
                    <a.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-navy-900">{a.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">
                      {a.body}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
