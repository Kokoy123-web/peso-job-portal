import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileBarChart,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useStore } from "../lib/store";
import type { Role } from "../lib/types";
import { cn } from "../lib/cn";
import { NotificationBell } from "./NotificationBell";
import { PesoSeal } from "./PesoSeal";

const ROLE_LABEL: Record<Role, string> = {
  job_seeker: "Job Seeker",
  employer: "Employer",
  peso_admin: "PESO Admin",
};

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const NAV: Record<Role, NavItem[]> = {
  job_seeker: [
    { to: "/seeker", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/seeker/jobs", label: "Find Jobs", icon: Search },
    { to: "/seeker/saved", label: "Saved Jobs", icon: Bookmark },
    { to: "/seeker/profile", label: "Profile & Resume", icon: FileText },
    { to: "/seeker/applications", label: "My Applications", icon: Briefcase },
    { to: "/seeker/programs", label: "Programs & Charter", icon: ClipboardList },
    { to: "/seeker/eligibility", label: "Eligibility Check", icon: Sparkles },
    { to: "/seeker/referrals", label: "Referral Slips", icon: QrCode },
    { to: "/seeker/settings", label: "Account settings", icon: Settings },
  ],
  employer: [
    { to: "/employer", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/employer/jobs", label: "Job Vacancies", icon: Briefcase },
    { to: "/employer/applicants", label: "Applicants", icon: Users },
    { to: "/employer/profile", label: "Company Profile", icon: Building2 },
    { to: "/employer/settings", label: "Account settings", icon: Settings },
  ],
  peso_admin: [
    { to: "/admin", label: "Analytics", icon: LayoutDashboard, end: true },
    { to: "/admin/reports", label: "DOLE Reports", icon: FileBarChart },
    { to: "/admin/satisfaction", label: "Satisfaction", icon: Star },
    { to: "/admin/verification", label: "Verification Queue", icon: ShieldCheck },
    { to: "/admin/jobs", label: "All Vacancies", icon: Briefcase },
    { to: "/admin/announcements", label: "Job Fair & Training", icon: CalendarDays },
    { to: "/admin/settings", label: "Account settings", icon: Settings },
  ],
};

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <PesoSeal size={36} />
      {!compact && (
        <span className="leading-tight">
          <span className={cn("block text-[15px] font-extrabold tracking-tight", light ? "text-white" : "text-navy-900")}>
            PESO Job Portal
          </span>
          <span className={cn("block text-[11px] font-medium", light ? "text-white/60" : "text-slate-500")}>
            Bunawan, Agusan del Sur
          </span>
        </span>
      )}
    </Link>
  );
}

function VerificationChip({ status }: { status: string }) {
  if (status === "verified")
    return (
      <span className="badge bg-gold-50 text-gold-700 ring-1 ring-gold-200">
        <BadgeCheck className="h-3.5 w-3.5" /> PESO Verified
      </span>
    );
  if (status === "pending")
    return (
      <span className="badge bg-amber-50 text-amber-700 ring-1 ring-amber-200">Verification pending</span>
    );
  return <span className="badge bg-rose-50 text-rose-700 ring-1 ring-rose-200">Verification rejected</span>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { currentUser, currentEmployerProfile, signOut } = useStore();
  const [open, setOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const location = useLocation();
  if (!currentUser) return <>{children}</>;
  const items = NAV[currentUser.role];
  const activeItem = items.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)));

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white print:hidden lg:flex">
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Brand />
        </div>
        <div className="px-4 py-4">
          <p className="px-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
            {ROLE_LABEL[currentUser.role]} workspace
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {items.map((item) => {
            const active = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  active
                    ? "bg-navy-700 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-navy-800",
                )}
              >
                <item.icon className="h-4.5 w-4.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {currentUser.role === "employer" && currentEmployerProfile && (
          <div className="mx-3 mb-3 rounded-xl bg-slate-50 p-3">
            <VerifiedInline status={currentEmployerProfile.verificationStatus} />
          </div>
        )}
        <div className="border-t border-slate-100 p-3">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100"
          >
            <LogOut className="h-4.5 w-4.5" /> Sign out
          </button>
        </div>
      </aside>

      <div className="print:pl-0 lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur print:hidden sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileNav(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Brand compact />
            </div>
            <div className="hidden lg:block">
              <h1 className="text-base font-bold text-navy-900">{activeItem?.label ?? "Dashboard"}</h1>
              <p className="text-xs text-slate-500">{new Date().toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/announcements"
              className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:flex"
            >
              <CalendarDays className="h-4 w-4" /> Advisories
            </Link>
            <NotificationBell />
            <div className="relative">
              <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 py-1.5 pr-2 pl-1.5 hover:bg-slate-50"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy-700 text-xs font-bold text-white">
                  {currentUser.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[150px] truncate text-xs font-bold text-navy-900">{currentUser.name}</span>
                  <span className="block text-[10px] text-slate-500">{ROLE_LABEL[currentUser.role]}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-navy-900">{currentUser.email}</p>
                    <p className="text-xs text-slate-500">{currentUser.barangay}, Bunawan</p>
                  </div>
                  <Link
                    to={
                      currentUser.role === "employer"
                        ? "/employer/settings"
                        : currentUser.role === "peso_admin"
                          ? "/admin/settings"
                          : "/seeker/settings"
                    }
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4" /> Account settings
                  </Link>
                  <button
                    onClick={signOut}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>

      {/* Mobile drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileNav(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <Brand />
              <button onClick={() => setMobileNav(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {items.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNav(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <item.icon className="h-4.5 w-4.5" /> {item.label}
                </Link>
              ))}
            </nav>
            <button
              onClick={signOut}
              className="mt-6 flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600"
            >
              <LogOut className="h-4.5 w-4.5" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function VerifiedInline({ status }: { status: string }) {
  return (
    <div className="text-xs text-slate-600">
      <p className="mb-1 font-semibold text-slate-500">PESO status</p>
      <VerificationChip status={status} />
    </div>
  );
}

export { VerificationChip };
