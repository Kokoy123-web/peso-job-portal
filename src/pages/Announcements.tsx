import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Megaphone, ArrowLeft, GraduationCap, Briefcase } from "lucide-react";
import { Brand } from "../components/AppShell";
import { useStore } from "../lib/store";
import { formatDate } from "../lib/store";

const TYPE_META = {
  job_fair: { label: "Job Fair", icon: Briefcase, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  training: { label: "Training", icon: GraduationCap, cls: "bg-navy-50 text-navy-700 ring-navy-200" },
  advisory: { label: "Advisory", icon: Megaphone, cls: "bg-amber-50 text-amber-800 ring-amber-200" },
} as const;

export default function Announcements() {
  const { db } = useStore();
  const items = [...db.announcements].sort((a, b) => +new Date(a.eventDate) - +new Date(b.eventDate));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-800">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </div>
      </header>

      <div className="bg-blue-950">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <p className="text-xs font-bold tracking-[0.18em] text-emerald-300 uppercase">PESO bulletin board</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Job fairs, TESDA trainings, and advisories
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/65">
            Official schedules from the Municipal Public Employment Service Office of Bunawan, Agusan del Sur.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="space-y-3">
          {items.map((a) => {
            const meta = TYPE_META[a.type];
            const past = new Date(a.eventDate) < new Date();
            return (
              <article key={a.id} className="card-pad">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`badge ring-1 ${meta.cls}`}>
                    <meta.icon className="h-3.5 w-3.5" /> {meta.label}
                  </span>
                  {past ? (
                    <span className="badge bg-slate-100 text-slate-500">Past event</span>
                  ) : (
                    <span className="badge bg-emerald-50 text-emerald-700">Upcoming</span>
                  )}
                  <span className="ml-auto text-xs text-slate-400">Posted {formatDate(a.createdAt)}</span>
                </div>
                <h2 className="mt-3 text-lg font-extrabold text-navy-900">{a.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{a.content}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-slate-400" /> {formatDate(a.eventDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" /> {a.location}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-navy-900 p-6 text-center text-white">
          <h2 className="text-lg font-extrabold">Bring your resume to the next job fair</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-white/70">
            Build and print a PESO-formatted resume in minutes. It is free for all residents.
          </p>
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to="/signin?role=job_seeker" className="btn-emerald">Build my resume</Link>
            <Link to="/jobs" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10">
              Browse jobs
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
