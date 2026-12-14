import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  GraduationCap,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  UserRound,
  Wrench,
  Briefcase,
  FileBadge,
} from "lucide-react";
import { useStore } from "../../lib/store";
import { PageHeader, Toast } from "../../components/ui";
import { ResumeSheet } from "../../components/ResumeSheet";
import { profileCompleteness } from "./SeekerDashboard";
import {
  EDUCATION_LEVELS,
  SKILL_OPTIONS,
  type EducationEntry,
  type ExperienceEntry,
  type SeekerProfile,
} from "../../lib/types";
import { BARANGAYS } from "../../lib/demoData";
import { cn } from "../../lib/cn";

const STEPS = [
  { id: 1, label: "Personal", icon: UserRound },
  { id: 2, label: "Education", icon: GraduationCap },
  { id: 3, label: "Experience", icon: Briefcase },
  { id: 4, label: "Skills & Certs", icon: Wrench },
  { id: 5, label: "Review", icon: FileBadge },
];

const newId = () => Math.random().toString(36).slice(2, 9);

export default function ProfileBuilder() {
  const { currentUser, currentSeekerProfile, saveSeekerProfile } = useStore();
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [draft, setDraft] = useState<SeekerProfile>(
    currentSeekerProfile ?? {
      userId: currentUser?.id ?? "",
      bio: "",
      address: "",
      birthDate: "",
      education: [],
      experience: [],
      skills: [],
      certifications: [],
      updatedAt: Date.now(),
    },
  );
  const [customSkill, setCustomSkill] = useState("");
  const [certInput, setCertInput] = useState("");

  if (!currentUser) return null;
  const completeness = useMemo(() => profileCompleteness(draft), [draft]);
  const previewUser = currentUser;

  const update = (patch: Partial<SeekerProfile>) => setDraft((prev) => ({ ...prev, ...patch }));
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  function save(goNext = false) {
    saveSeekerProfile(draft);
    notify("Profile saved. Your resume is updated.");
    if (goNext) setStep((s) => Math.min(5, s + 1));
  }

  function addEducation(entry: FormData) {
    const item: EducationEntry = {
      id: newId(),
      level: String(entry.get("level")) as EducationEntry["level"],
      school: String(entry.get("school") ?? "").trim(),
      course: String(entry.get("course") ?? "").trim(),
      yearGraduated: String(entry.get("yearGraduated") ?? "").trim(),
    };
    if (!item.school) return;
    update({ education: [...draft.education, item] });
  }

  function addExperience(entry: FormData) {
    const item: ExperienceEntry = {
      id: newId(),
      company: String(entry.get("company") ?? "").trim(),
      position: String(entry.get("position") ?? "").trim(),
      startYear: String(entry.get("startYear") ?? "").trim(),
      endYear: String(entry.get("endYear") ?? "").trim(),
      description: String(entry.get("description") ?? "").trim(),
    };
    if (!item.company || !item.position) return;
    update({ experience: [...draft.experience, item] });
  }

  const toggleSkill = (skill: string) =>
    update({
      skills: draft.skills.includes(skill)
        ? draft.skills.filter((s) => s !== skill)
        : [...draft.skills, skill],
    });

  return (
    <div>
      <PageHeader
        title="Profile & resume builder"
        subtitle="Complete each step. Your data becomes your official PESO resume."
        actions={
          <>
            <button onClick={() => setShowPreview((v) => !v)} className="btn-ghost lg:hidden">
              <Eye className="h-4 w-4" /> Preview
            </button>
            <Link to="/seeker/resume" className="btn-gold">
              <Printer className="h-4 w-4" /> Print resume
            </Link>
          </>
        }
      />

      {/* Progress */}
      <div className="card-pad mb-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-500">Profile strength</p>
          <p className="text-xs font-bold text-gold-600">{completeness}%</p>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${completeness}%` }} />
        </div>
        <div className="mt-4 flex gap-1 overflow-x-auto">
          {STEPS.map((s) => (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              className={cn(
                "flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-bold whitespace-nowrap transition",
                step === s.id
                  ? "bg-navy-700 text-white"
                  : step > s.id
                    ? "bg-gold-50 text-gold-700"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100",
              )}
            >
              {step > s.id ? <Check className="h-3.5 w-3.5" /> : <s.icon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{s.label}</span>
              <span className="sm:hidden">{s.id}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className={cn("lg:col-span-7", showPreview && "hidden lg:block")}>
          <div className="card-pad">
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-navy-900">Personal details</h3>
                <div>
                  <label className="label">Career objective / bio</label>
                  <textarea
                    className="input min-h-24 resize-y"
                    value={draft.bio}
                    onChange={(e) => update({ bio: e.target.value })}
                    placeholder="Example: Customer service professional with 3 years of retail and BPO experience, looking for a local full-time role."
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label">Date of birth</label>
                    <input type="date" className="input" value={draft.birthDate} onChange={(e) => update({ birthDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Barangay</label>
                    <select
                      className="input"
                      value={currentUser.barangay}
                      disabled
                      title="Barangay comes from your account. Contact PESO to change it."
                    >
                      {BARANGAYS.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Street address</label>
                  <input
                    className="input"
                    value={draft.address}
                    onChange={(e) => update({ address: e.target.value })}
                    placeholder="House no., street, sitio"
                  />
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  <p className="font-semibold text-slate-700">Contact details used on your resume</p>
                  <p className="mt-1">{currentUser.name} · {currentUser.phone} · {currentUser.email}</p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="text-sm font-bold text-navy-900">Educational attainment</h3>
                <p className="mt-0.5 text-xs text-slate-500">Add your highest education first.</p>
                <div className="mt-3 space-y-2">
                  {draft.education.map((e) => (
                    <div key={e.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-navy-900">{e.level}</p>
                        <p className="text-xs text-slate-600">{e.school}{e.course ? ` — ${e.course}` : ""}</p>
                        <p className="text-[11px] text-slate-400">Graduated {e.yearGraduated || "—"}</p>
                      </div>
                      <button
                        onClick={() => update({ education: draft.education.filter((x) => x.id !== e.id) })}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Remove education"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {draft.education.length === 0 && (
                    <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">No education entries yet.</p>
                  )}
                </div>
                <form
                  className="mt-4 space-y-3 rounded-xl border border-dashed border-slate-300 p-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addEducation(new FormData(e.currentTarget));
                    e.currentTarget.reset();
                  }}
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label">Level</label>
                      <select name="level" className="input">
                        {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Year graduated</label>
                      <input name="yearGraduated" className="input" placeholder="2024" />
                    </div>
                  </div>
                  <div>
                    <label className="label">School name</label>
                    <input name="school" className="input" placeholder="Bunawan National High School" required />
                  </div>
                  <div>
                    <label className="label">Course / strand (optional)</label>
                    <input name="course" className="input" placeholder="BS Information Technology" />
                  </div>
                  <button className="btn-soft w-full text-xs" type="submit">
                    <Plus className="h-4 w-4" /> Add education
                  </button>
                </form>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="text-sm font-bold text-navy-900">Work experience</h3>
                <p className="mt-0.5 text-xs text-slate-500">Include OJT, part-time, and barangay work. Leave empty if none yet.</p>
                <div className="mt-3 space-y-2">
                  {draft.experience.map((x) => (
                    <div key={x.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
                      <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-navy-900">{x.position}</p>
                        <p className="text-xs text-slate-600">{x.company} · {x.startYear}–{x.endYear || "Present"}</p>
                        {x.description && <p className="mt-1 text-xs text-slate-500">{x.description}</p>}
                      </div>
                      <button
                        onClick={() => update({ experience: draft.experience.filter((y) => y.id !== x.id) })}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Remove experience"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {draft.experience.length === 0 && (
                    <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">No work experience yet.</p>
                  )}
                </div>
                <form
                  className="mt-4 space-y-3 rounded-xl border border-dashed border-slate-300 p-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addExperience(new FormData(e.currentTarget));
                    e.currentTarget.reset();
                  }}
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label">Position</label>
                      <input name="position" className="input" placeholder="Cashier" required />
                    </div>
                    <div>
                      <label className="label">Company</label>
                      <input name="company" className="input" placeholder="Metro Retail Grocery" required />
                    </div>
                    <div>
                      <label className="label">Start year</label>
                      <input name="startYear" className="input" placeholder="2020" />
                    </div>
                    <div>
                      <label className="label">End year</label>
                      <input name="endYear" className="input" placeholder="2023 (blank = present)" />
                    </div>
                  </div>
                  <div>
                    <label className="label">What did you do?</label>
                    <textarea name="description" className="input min-h-20" placeholder="Handled cashiering, customer inquiries, and daily sales reports." />
                  </div>
                  <button className="btn-soft w-full text-xs" type="submit">
                    <Plus className="h-4 w-4" /> Add experience
                  </button>
                </form>
              </div>
            )}

            {step === 4 && (
              <div>
                <h3 className="text-sm font-bold text-navy-900">Skills and certifications</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Selected skills ({draft.skills.length}) drive your job match score.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[...new Set([...SKILL_OPTIONS, ...draft.skills])].map((skill) => {
                    const active = draft.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                          active
                            ? "border-gold-500 bg-gold-50 text-gold-700"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                        )}
                      >
                        {active && <Check className="mr-0.5 inline h-3 w-3" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <form
                  className="mt-3 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const value = customSkill.trim();
                    if (value && !draft.skills.includes(value)) update({ skills: [...draft.skills, value] });
                    setCustomSkill("");
                  }}
                >
                  <input
                    className="input"
                    placeholder="Add another skill (e.g. Barangay health volunteering)"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                  />
                  <button className="btn-ghost shrink-0 text-xs" type="submit">
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </form>

                <h4 className="mt-6 text-sm font-bold text-navy-900">TESDA / other certifications</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {draft.certifications.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-800">
                      {c}
                      <button
                        onClick={() => update({ certifications: draft.certifications.filter((x) => x !== c) })}
                        aria-label={`Remove ${c}`}
                        type="button"
                      >
                        <Trash2 className="h-3 w-3 text-navy-500 hover:text-rose-600" />
                      </button>
                    </span>
                  ))}
                  {draft.certifications.length === 0 && (
                    <p className="text-xs text-slate-500">Example: TESDA NC II - Shielded Metal Arc Welding</p>
                  )}
                </div>
                <form
                  className="mt-3 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const value = certInput.trim();
                    if (value && !draft.certifications.includes(value))
                      update({ certifications: [...draft.certifications, value] });
                    setCertInput("");
                  }}
                >
                  <input
                    className="input"
                    placeholder="TESDA NC II - Cookery"
                    value={certInput}
                    onChange={(e) => setCertInput(e.target.value)}
                  />
                  <button className="btn-ghost shrink-0 text-xs" type="submit">
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </form>

                <label className="mt-6 block cursor-pointer rounded-xl border border-dashed border-slate-300 p-4 text-center">
                  <span className="text-xs font-semibold text-navy-800">
                    <Plus className="mr-1 inline h-4 w-4" /> Attach scanned resume or certificate (optional)
                  </span>
                  <span className="mt-1 block text-[11px] text-slate-500">
                    {draft.uploadedResumeId ? "1 file attached" : "PDF or JPG, up to 5 MB. Stored in Convex File Storage."}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        update({ uploadedResumeId: `local:${file.name}` });
                        notify(`${file.name} attached. Upload to Convex Storage on save.`);
                      }
                    }}
                  />
                </label>
              </div>
            )}

            {step === 5 && (
              <div>
                <h3 className="text-sm font-bold text-navy-900">Review and save</h3>
                <p className="mt-0.5 text-xs text-slate-500">Check your details, then save to publish your PESO resume.</p>
                <div className="mt-3 space-y-2 text-sm">
                  {[
                    { label: "Career objective", value: draft.bio ? "Added" : "Missing" },
                    { label: "Date of birth", value: draft.birthDate || "Missing" },
                    { label: "Address", value: draft.address || "Missing" },
                    { label: "Education entries", value: `${draft.education.length}` },
                    { label: "Work experience", value: `${draft.experience.length}` },
                    { label: "Skills", value: `${draft.skills.length}` },
                    { label: "Certifications", value: `${draft.certifications.length}` },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between border-b border-slate-100 py-1.5">
                      <span className="text-slate-600">{row.label}</span>
                      <span className={row.value === "Missing" ? "font-semibold text-rose-600" : "font-semibold text-slate-800"}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-gold-50 p-3 text-xs text-gold-900">
                  <p className="flex items-center gap-1.5 font-bold">
                    <Sparkles className="h-4 w-4" /> Ranking tip
                  </p>
                  <p className="mt-1">
                    Employers see applicants sorted by skills match, education, and barangay proximity.
                    Add at least 5 skills and your TESDA certifications to rank higher.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1}
                className="btn-ghost text-xs"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <div className="flex gap-2">
                <button onClick={() => save()} className="btn-ghost text-xs">
                  <Save className="h-4 w-4" /> Save
                </button>
                {step < 5 ? (
                  <button onClick={() => save(true)} className="btn-primary text-xs">
                    Save & continue <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <Link to="/seeker/resume" className="btn-gold text-xs">
                    <Printer className="h-4 w-4" /> Finish & print
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Live preview */}
        <div className={cn("lg:col-span-5", !showPreview && "hidden lg:block")}>
          <div className="sticky top-20">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Live resume preview</p>
              <Link to="/seeker/resume" className="text-[11px] font-bold text-navy-700 hover:underline">
                Full view
              </Link>
            </div>
            <div className="max-h-[calc(100vh-9rem)] overflow-auto rounded-2xl bg-slate-200/60 p-3">
              <div className="origin-top scale-[0.62] xl:scale-75" style={{ width: "210mm" }}>
                <ResumeSheet user={previewUser} profile={draft} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast} />}
    </div>
  );
}
