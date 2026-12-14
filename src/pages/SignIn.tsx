import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { useStore } from "../lib/store";
import { BARANGAYS, EMPLOYMENT_STATUSES, INDUSTRIES, MUNICIPALITY, SEX_OPTIONS } from "../lib/demoData";
import { ROLES, type Role } from "../lib/types";
import { PesoSeal } from "../components/PesoSeal";

const ROLE_ICON = { job_seeker: Users, employer: Building2, peso_admin: ShieldCheck } as const;
const homeFor = (role: Role) =>
  role === "employer" ? "/employer" : role === "peso_admin" ? "/admin" : "/seeker";

export default function SignIn() {
  const { db, signIn, signUp } = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = (params.get("role") as Role) || "job_seeker";
  const [mode, setMode] = useState<"signin" | "register">(
    params.get("mode") === "register" ? "register" : "signin",
  );
  const [role, setRole] = useState<Role>(
    ROLES.some((r) => r.value === initialRole) ? initialRole : "job_seeker",
  );
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [consent, setConsent] = useState(false);
  const [reg, setReg] = useState({
    firstName: "",
    middleInitial: "",
    lastName: "",
    suffix: "",
    email: "",
    password: "",
    mobile: "",
    barangay: "",
    birthDate: "",
    sex: "",
    employmentStatus: "",
    companyName: "",
    industry: "",
    repName: "",
    position: "",
    contactNumber: "",
    businessBarangay: "",
    streetAddress: "",
  });

  const setR = (k: string, v: string) => setReg((r) => ({ ...r, [k]: v }));

  const regErrors = () => {
    const e: Record<string, string> = {};
    if (role === "job_seeker") {
      if (!reg.firstName.trim()) e.firstName = "First name is required.";
      if (!reg.lastName.trim()) e.lastName = "Last name is required.";
    }
    if (!reg.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.email)) e.email = "Enter a valid email.";
    if (!reg.password || reg.password.length < 8) e.password = "Password must be at least 8 characters.";
    const mobileDigits = reg.mobile.replace(/\D/g, "");
    if (role === "job_seeker") {
      if (!mobileDigits || mobileDigits.length !== 11 || !mobileDigits.startsWith("09"))
        e.mobile = "Enter an 11-digit mobile number starting with 09.";
      if (!reg.barangay) e.barangay = "Barangay is required.";
      if (!reg.birthDate) e.birthDate = "Birthdate is required.";
      else {
        const ts = new Date(reg.birthDate).getTime();
        const age = (Date.now() - ts) / (365.25 * 24 * 3600 * 1000);
        if (Number.isNaN(ts) || age < 15) e.birthDate = "You must be at least 15 years old.";
      }
      if (!reg.sex) e.sex = "Sex is required.";
      if (!reg.employmentStatus) e.employmentStatus = "Employment status is required.";
    }
    if (role === "employer") {
      if (!reg.companyName.trim()) e.companyName = "Business name is required.";
      if (!reg.industry) e.industry = "Industry is required.";
      if (!reg.repName.trim()) e.repName = "Representative name is required.";
      if (!reg.position.trim()) e.position = "Position is required.";
      const cDigits = reg.contactNumber.replace(/\D/g, "");
      if (!reg.contactNumber.trim() || cDigits.length < 7)
        e.contactNumber = "Enter a valid contact number.";
      if (!reg.businessBarangay) e.businessBarangay = "Business barangay is required.";
      if (!reg.streetAddress.trim()) e.streetAddress = "Street / address is required.";
    }
    if (!consent) e.consent = "You must agree to the data privacy consent.";
    return e;
  };

  const demoAccounts = db.users.filter((u) => u.role === role);

  function handleSignIn(userId: string) {
    signIn(userId);
    const user = db.users.find((u) => u.id === userId);
    navigate(params.get("next") || homeFor(user?.role ?? "job_seeker"));
  }

  function submitSignIn(form: FormData) {
    const typed = String(form.get("email") ?? "").trim();
    const match = db.users.find((u) => u.email.toLowerCase() === typed.toLowerCase());
    if (!match) {
      setError("No account uses that email in this preview. Use a demo account below.");
      return;
    }
    const typedPassword = String(form.get("password") ?? "");
    if (match.password && match.password !== typedPassword) {
      setError("That password is not correct for this account.");
      return;
    }
    handleSignIn(match.id);
  }

  function handleRegister() {
    const errs = regErrors();
    if (Object.keys(errs).length) {
      setError(Object.values(errs)[0]);
      return;
    }
    const fullName = [reg.firstName, reg.middleInitial, reg.lastName, reg.suffix]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(" ");
    if (db.users.some((u) => u.email.toLowerCase() === reg.email.trim().toLowerCase())) {
      setError("That email already has an account. Sign in instead.");
      return;
    }
    try {
      const user = signUp({
        name: fullName || reg.repName || reg.companyName,
        email: reg.email.trim(),
        phone: reg.mobile.trim() || reg.contactNumber.trim(),
        role,
        barangay: role === "employer" ? reg.businessBarangay : reg.barangay,
        companyName: reg.companyName,
        password: reg.password,
        sex: reg.sex,
        birthDate: reg.birthDate,
        employmentStatus: reg.employmentStatus,
        industry: reg.industry,
        representativeName: reg.repName,
        position: reg.position,
        contactNumber: reg.contactNumber,
        streetAddress: reg.streetAddress,
        businessBarangay: reg.businessBarangay,
      });
      navigate(homeFor(user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    }
  }

  return (
    <div className="brand-texture relative min-h-screen">
      <div className="brand-pattern absolute inset-0 opacity-70" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <PesoSeal size={40} />
            <span className="leading-tight">
              <span className="block font-display text-[15px] font-extrabold text-white">
                PESO Job Portal
              </span>
              <span className="block text-[11px] font-medium text-white/60">{MUNICIPALITY}</span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to portal
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-6 sm:py-10">
          <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/40 lg:grid-cols-[0.85fr_1fr]">
            {/* Brand panel */}
            <div className="brand-texture relative hidden flex-col items-center justify-center px-9 py-12 text-center text-white lg:flex">
              <div className="brand-pattern absolute inset-0 opacity-60" />
              <div className="relative">
                <span className="inline-flex items-center rounded-full border border-sky-400/40 px-3.5 py-1.5 text-[9px] font-bold tracking-[0.2em] text-sky-200 uppercase">
                  PESO Digital Employment
                </span>
                <PesoSeal size={132} className="seal-shadow mx-auto mt-7 rounded-full ring-4 ring-white/25" />
                <h2 className="mt-6 font-display text-2xl leading-snug font-extrabold">
                  PESO Job &amp; Skills
                  <br />
                  Matching Portal
                </h2>
                <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-relaxed text-white/70">
                  Find verified local jobs, manage applicants, and match skills with your barangay.
                </p>
                <p className="mt-6 font-serif text-base italic text-sky-300">
                  Empowering Communities Through Local Employment
                </p>
              </div>
            </div>

            {/* Form panel */}
            <div className="p-6 sm:p-9">
              <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError("");
                  }}
                  className={
                    mode === "signin"
                      ? "inline-flex items-center justify-center gap-2 rounded-full bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
                      : "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:text-navy-800"
                  }
                >
                  <Lock className="h-4 w-4" /> Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={
                    mode === "register"
                      ? "inline-flex items-center justify-center gap-2 rounded-full bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
                      : "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:text-navy-800"
                  }
                >
                  <User className="h-4 w-4" /> Register
                </button>
              </div>

              <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-navy-950">
                {mode === "signin" ? "Welcome Back!" : "Create Your Account"}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                {mode === "signin"
                  ? "Please log in to your account"
                  : "Register as a job seeker or a local employer"}
              </p>

              {/* Role picker */}
              <div className="mt-5 grid grid-cols-3 gap-2">
                {ROLES.map((r) => {
                  const Icon = ROLE_ICON[r.value];
                  const active = role === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => {
                        setRole(r.value);
                        setError("");
                        setNotice("");
                      }}
                      className={
                        active
                          ? "flex flex-col items-center gap-1.5 rounded-xl border-2 border-navy-700 bg-navy-50 px-2 py-2.5 text-[11px] font-bold text-navy-900"
                          : "flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 px-2 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:border-navy-300"
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {r.label}
                    </button>
                  );
                })}
              </div>

              {error && (
                <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}
              {notice && (
                <p className="mt-4 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700">
                  {notice}
                </p>
              )}

              {mode === "signin" ? (
                <>
                  <form
                    className="mt-5 space-y-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setError("");
                      submitSignIn(new FormData(e.currentTarget));
                    }}
                  >
                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-navy-950">
                        Username or Email
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your username or email"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="password" className="text-xs font-semibold text-navy-950">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setNotice(
                              "This preview has no passwords. Pick a demo account below, or ask PESO staff for a reset in production.",
                            )
                          }
                          className="text-xs font-semibold text-navy-700 hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          required
                          placeholder="Enter your password"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        Preview accounts without a saved password accept any password. Set one in
                        Account settings.
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-navy-800 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-900"
                    >
                      Log in
                    </button>
                  </form>

                  <div className="my-5 flex items-center gap-3">
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      Or use a demo account
                    </span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>

                  <div className="space-y-2">
                    {demoAccounts.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => handleSignIn(u.id)}
                        className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left transition hover:border-navy-300 hover:bg-navy-50"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-100 text-xs font-bold text-navy-800">
                          {u.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-navy-950">
                            {u.name}
                          </span>
                          <span className="block truncate text-xs text-slate-500">{u.email}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <BadgeCheck className="h-4 w-4 text-navy-600" />
                    Demo accounts only. Connect Convex Auth for production sign-in.
                  </p>

                  <p className="mt-5 text-center text-sm text-slate-600">
                    Not registered yet?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("register");
                        setError("");
                      }}
                      className="font-bold text-navy-800 hover:underline"
                    >
                      {role === "employer" ? "Register your business" : "Register as a job seeker"}
                    </button>
                  </p>
                </>
              ) : (
                <div className="mt-5 space-y-3.5">
                  {role === "job_seeker" && (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">First name *</label>
                          <input value={reg.firstName} onChange={(e) => setR("firstName", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Middle initial</label>
                          <input value={reg.middleInitial} onChange={(e) => setR("middleInitial", e.target.value)} maxLength={3} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Last name *</label>
                          <input value={reg.lastName} onChange={(e) => setR("lastName", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Suffix</label>
                          <select value={reg.suffix} onChange={(e) => setR("suffix", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10">
                            <option value="">None</option>
                            <option value="Jr.">Jr.</option>
                            <option value="Sr.">Sr.</option>
                            <option value="III">III</option>
                            <option value="IV">IV</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Email address *</label>
                        <input type="email" value={reg.email} onChange={(e) => setR("email", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Password * (min 8 characters)</label>
                        <div className="relative">
                          <input type={showRegPassword ? "text" : "password"} value={reg.password} onChange={(e) => setR("password", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                          <button type="button" onClick={() => setShowRegPassword((v) => !v)} className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400">
                            {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Mobile number * (09XX-XXX-XXXX)</label>
                        <input value={reg.mobile} onChange={(e) => setR("mobile", e.target.value)} placeholder="09171234567" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Barangay *</label>
                          <select value={reg.barangay} onChange={(e) => setR("barangay", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10">
                            <option value="">Select barangay</option>
                            {BARANGAYS.map((b) => (<option key={b} value={b}>{b}</option>))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Birthdate * (15+ years)</label>
                          <input type="date" value={reg.birthDate} onChange={(e) => setR("birthDate", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Sex *</label>
                          <select value={reg.sex} onChange={(e) => setR("sex", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10">
                            <option value="">Select</option>
                            {SEX_OPTIONS.map((s) => (<option key={s} value={s}>{s}</option>))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Current employment status *</label>
                          <select value={reg.employmentStatus} onChange={(e) => setR("employmentStatus", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10">
                            <option value="">Select</option>
                            {EMPLOYMENT_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                          </select>
                        </div>
                      </div>
                    </>
                  )}

                  {role === "employer" && (
                    <>
                      <div className="rounded-xl bg-sky-50 px-3 py-2 text-xs text-sky-700 ring-1 ring-sky-200">
                        Note: After creating your account, please upload your Bunawan Mayor's/Business Permit or DTI/SEC registration in your dashboard for PESO verification before posting job vacancies.
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Company / business name *</label>
                        <input value={reg.companyName} onChange={(e) => setR("companyName", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Industry / nature of business *</label>
                        <select value={reg.industry} onChange={(e) => setR("industry", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10">
                          <option value="">Select</option>
                          {INDUSTRIES.map((s) => (<option key={s} value={s}>{s}</option>))}
                        </select>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Authorized representative / HR full name *</label>
                          <input value={reg.repName} onChange={(e) => setR("repName", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Position / designation *</label>
                          <input value={reg.position} onChange={(e) => setR("position", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Business email address *</label>
                        <input type="email" value={reg.email} onChange={(e) => setR("email", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Password * (min 8 characters)</label>
                        <div className="relative">
                          <input type={showRegPassword ? "text" : "password"} value={reg.password} onChange={(e) => setR("password", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                          <button type="button" onClick={() => setShowRegPassword((v) => !v)} className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400">
                            {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-navy-950">Official contact number *</label>
                        <input value={reg.contactNumber} onChange={(e) => setR("contactNumber", e.target.value)} placeholder="09xx xxx xxxx or (085) ..." className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Business barangay *</label>
                          <select value={reg.businessBarangay} onChange={(e) => setR("businessBarangay", e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10">
                            <option value="">Select barangay</option>
                            {BARANGAYS.map((b) => (<option key={b} value={b}>{b}</option>))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-navy-950">Exact street / address *</label>
                          <input value={reg.streetAddress} onChange={(e) => setR("streetAddress", e.target.value)} placeholder="Bunawan-Veruela Road, Poblacion" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10" />
                        </div>
                      </div>
                    </>
                  )}

                  {role === "peso_admin" && (
                    <p className="rounded-xl bg-sky-100 px-3 py-2 text-xs text-sky-700">
                      PESO staff accounts are issued by the LGU administrator. Use a demo admin account to explore the console.
                    </p>
                  )}

                  <label className="flex items-start gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                    <span>
                      I hereby certify that the information provided is true and correct, and I consent to the collection and processing of my personal/business data by PESO Bunawan, Agusan del Sur in accordance with the Data Privacy Act of 2012 (RA 10173).
                    </span>
                  </label>

                  {role !== "peso_admin" && Object.keys(regErrors()).length > 0 && (
                    <p className="text-xs text-rose-600">{Object.values(regErrors())[0]}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => { setError(""); handleRegister(); }}
                    disabled={role === "peso_admin" || Object.keys(regErrors()).length > 0}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-800 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Create account <ArrowRight className="h-4 w-4" />
                  </button>

                  <p className="pt-1 text-center text-sm text-slate-600">
                    Already registered?{" "}
                    <button type="button" onClick={() => { setMode("signin"); setError(""); }} className="font-bold text-navy-800 hover:underline">
                      Sign in
                    </button>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="pb-2 text-center font-serif text-xs italic text-sky-300/90">
          Empowering Communities Through Local Employment
        </p>
      </div>
    </div>
  );
}
