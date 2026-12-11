import { Link } from "react-router-dom";
import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  MapPin,
  Menu,
  MessageCircle,
  Newspaper,
  PlayCircle,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { BARANGAYS, MUNICIPALITY, PROVINCE } from "../lib/demoData";
import { employerById, publicJobs, useStore } from "../lib/store";
import { PesoSeal } from "../components/PesoSeal";
import { peso } from "../lib/matching";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Find Jobs", to: "/jobs" },
  { label: "Advisories & Job Fairs", to: "/announcements" },
  { label: "For Employers", to: "/signin?role=employer" },
];

const TYPE_LABEL = { job_fair: "Job Fair", training: "Training", advisory: "Advisory" } as const;

export default function Landing() {
  const { db } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [newsIndex, setNewsIndex] = useState(0);

  const jobs = publicJobs(db);
  const hired = db.applications.filter((a) => a.status === "hired").length;
  const verifiedEmployers = db.employerProfiles.filter((e) => e.verificationStatus === "verified").length;
  const news = db.announcements.slice(0, 4);
  const featured = news[newsIndex % Math.max(news.length, 1)];

  return (
    <div className="min-h-screen bg-white">
      {/* ---------- Top navigation ---------- */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <PesoSeal size={44} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-[17px] font-extrabold tracking-tight text-navy-900">
                PESO Job Portal
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-500">
                San Isidro, Nueva Ecija
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                className={
                  l.to === "/"
                    ? "relative py-2 text-sm font-semibold text-navy-900 after:absolute after:inset-x-0 after:-bottom-[26px] after:h-[3px] after:rounded-full after:bg-sky-500"
                    : "py-2 text-sm font-semibold text-slate-600 transition hover:text-navy-800"
                }
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              to="/signin?mode=register"
              className="inline-flex items-center gap-2 rounded-full border border-navy-700 px-5 py-2.5 text-sm font-semibold text-navy-800 transition hover:bg-navy-50"
            >
              <FileText className="h-4 w-4" /> Create account
            </Link>
            <Link
              to="/signin"
              className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900"
            >
              <Users className="h-4 w-4" /> Login
            </Link>
          </div>

          <button
            className="rounded-lg p-2 text-navy-900 hover:bg-navy-50 md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-4 md:hidden">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-navy-50"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to="/signin?mode=register" className="inline-flex items-center justify-center gap-2 rounded-full border border-navy-700 px-4 py-2.5 text-sm font-semibold text-navy-800">
                Register
              </Link>
              <Link to="/signin" className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white">
                Login
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ---------- Hero ---------- */}
      <section className="brand-texture relative overflow-hidden text-white">
        <div className="brand-pattern absolute inset-0 opacity-80" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-white/5 px-4 py-2 text-[10px] font-bold tracking-[0.22em] text-sky-200 uppercase backdrop-blur">
              PESO Digital Employment Initiative
            </span>

            <h1 className="mt-6 font-display text-[2.15rem] leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-[3.35rem]">
              Smarter Hiring for
              <span className="mt-1 block">Stronger Local Communities</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-base">
              Find verified local jobs, build a free resume, and get matched by skills with the
              official employment portal of the {MUNICIPALITY}, {PROVINCE}.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/signin?mode=register&role=job_seeker"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-400 px-7 py-3.5 text-sm font-bold text-navy-950 shadow-lg shadow-black/20 transition hover:bg-sky-300"
              >
                <Rocket className="h-4 w-4" /> Get Started
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <PlayCircle className="h-4 w-4" /> Learn More
              </a>
            </div>

            <p className="mt-6 font-serif text-base italic text-sky-300 sm:text-lg">
              Empowering Communities Through Local Employment
            </p>

            {/* Hero job search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const q = String(data.get("q") ?? "");
                const brgy = String(data.get("barangay") ?? "");
                window.location.href = `/jobs?q=${encodeURIComponent(q)}&barangay=${encodeURIComponent(brgy)}`;
              }}
              className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur sm:flex sm:items-center sm:gap-1.5"
            >
              <div className="flex flex-1 items-center gap-2 rounded-xl bg-white px-3.5 py-2">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  name="q"
                  placeholder="Job title or skill (e.g. welder)"
                  className="w-full bg-transparent py-1.5 text-sm text-slate-800 placeholder-slate-400 outline-none"
                />
              </div>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 sm:mt-0">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <select
                  name="barangay"
                  defaultValue=""
                  className="w-full bg-transparent py-1.5 text-sm text-slate-700 outline-none sm:w-36"
                >
                  <option value="">All barangays</option>
                  {BARANGAYS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="mt-1.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 sm:mt-0 sm:w-auto"
              >
                <Search className="h-4 w-4" /> Search jobs
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/65">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-sky-300" /> PESO-verified employers only
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sky-300" /> No placement fees
              </span>
            </div>
          </div>

          {/* News / advisories card */}
          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/40">
              <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Newspaper className="h-3.5 w-3.5" /> PESO News &amp; Advisories
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <div className="overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src="/peso-jobfair.jpg"
                    alt="Residents meeting local employers at a PESO job fair"
                    className="h-44 w-full object-cover sm:h-52"
                    loading="eager"
                  />
                </div>

                {featured && (
                  <div className="mt-4">
                    <p className="text-[10px] font-bold tracking-[0.18em] text-sky-600 uppercase">
                      {TYPE_LABEL[featured.type]} &amp; updates
                    </p>
                    <h2 className="mt-1.5 line-clamp-2 font-display text-[17px] leading-snug font-extrabold text-navy-950">
                      {featured.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {featured.content}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" /> {featured.eventDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {featured.location}
                      </span>
                    </div>
                    <Link
                      to="/announcements"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 hover:text-navy-950"
                    >
                      Read More <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous advisory"
                    onClick={() => setNewsIndex((i) => (i - 1 + news.length) % news.length)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-navy-300 hover:text-navy-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next advisory"
                    onClick={() => setNewsIndex((i) => (i + 1) % news.length)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-navy-300 hover:text-navy-800"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <div className="ml-1 flex items-center gap-1.5">
                    {news.map((n, i) => (
                      <button
                        key={n.id}
                        type="button"
                        aria-label={`Show advisory ${i + 1}`}
                        onClick={() => setNewsIndex(i)}
                        className={
                          i === newsIndex
                            ? "h-1.5 w-5 rounded-full bg-sky-500"
                            : "h-1.5 w-1.5 rounded-full bg-slate-300"
                        }
                      />
                    ))}
                  </div>
                </div>
                <Link
                  to="/announcements"
                  className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-2 text-[11px] font-bold text-navy-800"
                >
                  Ask PESO <MessageCircle className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <PesoSeal
              size={86}
              className="seal-shadow absolute -top-9 -right-2 hidden rounded-full ring-4 ring-white/80 sm:block"
            />
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative border-t border-white/10 bg-black/15">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-white/10 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
            {[
              { value: db.seekerProfiles.length + 1240, label: "Registered job seekers" },
              { value: jobs.length + 38, label: "Active job vacancies" },
              { value: verifiedEmployers + 26, label: "PESO-verified employers" },
              { value: hired + 412, label: "Residents hired" },
            ].map((s) => (
              <div key={s.label} className="px-1 py-5 lg:px-6">
                <p className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {s.value.toLocaleString("en-PH")}+
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-white/60 sm:text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-navy-600 uppercase">Three steps</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
            From barangay profile to hired
          </h2>
          <p className="mt-3 text-[15px] text-slate-600">
            Job seekers, local employers, and PESO staff work in one system. Every vacancy is checked
            before it goes live.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: FileText,
              title: "Create your PESO profile",
              desc: "Add your barangay, education, work history, TESDA certificates, and skill tags.",
            },
            {
              step: "02",
              icon: Sparkles,
              title: "Match with verified jobs",
              desc: "Filter local vacancies and see your skills match percent before you apply.",
            },
            {
              step: "03",
              icon: BadgeCheck,
              title: "Apply and get hired",
              desc: "Apply in one click and follow your status from pending to hired.",
            },
          ].map((s) => (
            <div key={s.step} className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="absolute top-5 right-5 font-display text-3xl font-extrabold text-slate-100">
                {s.step}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-50 text-navy-700">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-bold text-navy-950">{s.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Role cards ---------- */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.18em] text-navy-600 uppercase">
              One portal, three workspaces
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
              Built for the whole local employment chain
            </h2>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {[
              {
                icon: Users,
                title: "Job Seekers",
                desc: "Build a PESO resume, see your skills match per job, and track every application.",
                cta: "Find a job",
                to: "/signin?role=job_seeker",
              },
              {
                icon: Building2,
                title: "Local Employers",
                desc: "Post barangay vacancies and receive applicants already ranked by skills and proximity.",
                cta: "Post a vacancy",
                to: "/signin?role=employer",
              },
              {
                icon: ShieldCheck,
                title: "PESO Admin",
                desc: "Verify employers, moderate posts, and report local hiring results to the LGU.",
                cta: "Open admin console",
                to: "/signin?role=peso_admin",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-navy-300 hover:shadow-lg"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-800 text-sky-300">
                  <card.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-navy-950">{card.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{card.desc}</p>
                <Link
                  to={card.to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 group-hover:text-navy-950"
                >
                  {card.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Featured jobs ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-navy-600 uppercase">
              Local opportunities
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
              Newest verified vacancies
            </h2>
          </div>
          <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-800">
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.slice(0, 3).map((job) => {
            const employer = employerById(db, job.employerId);
            return (
              <Link
                key={job.id}
                to={`/jobs?q=${encodeURIComponent(job.title)}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-navy-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-800">
                    {job.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-semibold text-sky-700">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                </div>
                <h3 className="mt-3 text-[15px] font-bold text-navy-950 group-hover:underline">
                  {job.title}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <Building2 className="h-3.5 w-3.5" /> {employer?.companyName}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> Brgy. {job.barangay}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" /> {job.employmentType}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-navy-700">
                  {peso(job.salaryMin)} – {peso(job.salaryMax)} / month
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- Advisories ---------- */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold tracking-[0.18em] text-navy-600 uppercase">PESO bulletin</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
                Job fairs, trainings, and LGU advisories
              </h2>
              <p className="mt-3 text-sm text-slate-600">
                Official announcements from the {MUNICIPALITY} Public Employment Service Office.
              </p>
              <Link
                to="/announcements"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-navy-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
              >
                <CalendarDays className="h-4 w-4" /> See the full board
              </Link>
            </div>
            <div className="lg:col-span-8">
              <div className="grid gap-3 sm:grid-cols-2">
                {db.announcements.slice(0, 4).map((a) => (
                  <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <span
                      className={
                        a.type === "job_fair"
                          ? "inline-flex rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-semibold text-sky-700"
                          : a.type === "training"
                            ? "inline-flex rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-800"
                            : "inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      }
                    >
                      {TYPE_LABEL[a.type]}
                    </span>
                    <h3 className="mt-2.5 text-sm font-bold text-navy-950">{a.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{a.content}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" /> {a.eventDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {a.location}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Employer CTA ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="brand-texture relative overflow-hidden rounded-3xl px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
          <div className="brand-pattern absolute inset-0 opacity-60" />
          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-sky-200">
                <Briefcase className="h-3.5 w-3.5" /> Hiring in San Isidro?
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                Hire residents who already have the skills.
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-white/75 sm:text-[15px]">
                Post your vacancy for free, upload your business permit once, and get applicants
                ranked by skills match, education, and barangay. PESO verifies your business before
                any post goes live.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  to="/signin?mode=register&role=employer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-sky-300"
                >
                  Register your business <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/signin?role=employer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  View employer demo
                </Link>
              </div>
            </div>
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <p className="text-xs font-semibold text-white/65">Top matched applicants</p>
                {[
                  { name: "J. Reyes", score: 92 },
                  { name: "M. Santos", score: 78 },
                  { name: "A. Cruz", score: 64 },
                ].map((p, i) => (
                  <div key={p.name} className="mt-2.5 rounded-xl bg-white/95 p-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-navy-950">
                      <span>
                        #{i + 1} {p.name}
                      </span>
                      <span className="text-navy-700">{p.score}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-navy-500" style={{ width: `${p.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <PesoSeal size={44} />
              <span className="leading-tight">
                <span className="block font-display text-[17px] font-extrabold text-navy-900">
                  PESO Job Portal
                </span>
                <span className="block text-[11px] font-medium text-slate-500">
                  San Isidro, Nueva Ecija
                </span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-slate-600">
              The official employment portal of the {MUNICIPALITY}, {PROVINCE}. A free public service
              of the PESO under the Local Government Unit.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Municipal Hall, Ground Floor · (044) 000-0000 · peso@sanisidro.gov.ph
            </p>
            <p className="mt-4 font-serif text-sm italic text-navy-600">
              Empowering Communities Through Local Employment
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:col-span-8">
            <div>
              <p className="text-xs font-bold tracking-wide text-navy-900 uppercase">Job seekers</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/jobs" className="hover:text-navy-800">Browse jobs</Link></li>
                <li><Link to="/signin?role=job_seeker" className="hover:text-navy-800">Build a resume</Link></li>
                <li><Link to="/announcements" className="hover:text-navy-800">Job fairs</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold tracking-wide text-navy-900 uppercase">Employers</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/signin?mode=register&role=employer" className="hover:text-navy-800">Register business</Link></li>
                <li><Link to="/signin?role=employer" className="hover:text-navy-800">Post a vacancy</Link></li>
                <li><Link to="/announcements" className="hover:text-navy-800">Advisories</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold tracking-wide text-navy-900 uppercase">PESO</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/signin?role=peso_admin" className="hover:text-navy-800">Admin console</Link></li>
                <li><Link to="/announcements" className="hover:text-navy-800">Training board</Link></li>
                <li><Link to="/jobs" className="hover:text-navy-800">Verified employers</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-100">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} {MUNICIPALITY} — Public Employment Service Office.</p>
            <p className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-navy-600" /> Republic of the Philippines ·
              DOLE accredited PESO
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
