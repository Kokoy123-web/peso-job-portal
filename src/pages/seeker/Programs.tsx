import { useMemo, useState } from "react";
import {
  Briefcase,
  ChevronDown,
  Clock,
  FileCheck2,
  GraduationCap,
  ListChecks,
  Send,
  Sprout,
} from "lucide-react";
import { useStore } from "../../lib/store";
import { PageHeader, EmptyState, Toast } from "../../components/ui";
import { Stepper } from "../../components/Stepper";
import { FeedbackModal } from "../../components/FeedbackModal";
import { PROGRAM_STATUS_FLOW, PROGRAM_STATUS_LABEL, type ProgramCategory } from "../../lib/types";
import { cn } from "../../lib/cn";

const CATEGORY_META: Record<ProgramCategory, { label: string; icon: typeof Briefcase; cls: string }> = {
  employment: { label: "Employment", icon: Briefcase, cls: "bg-navy-50 text-navy-700 ring-navy-200" },
  training: { label: "Training", icon: GraduationCap, cls: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  livelihood: { label: "Livelihood", icon: Sprout, cls: "bg-gold-50 text-gold-700 ring-gold-200" },
};

export default function Programs() {
  const { db, currentUser, applyToProgram } = useStore();
  const [expanded, setExpanded] = useState<string | null>(db.programs[0]?.id ?? null);
  const [checked, setChecked] = useState<Record<string, string[]>>({});
  const [toast, setToast] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!currentUser) return null;

  const myApps = useMemo(
    () =>
      db.programApplications
        .filter((pa) => pa.seekerId === currentUser.id)
        .sort((a, b) => b.submittedAt - a.submittedAt),
    [db.programApplications, currentUser.id],
  );

  function toggle(programId: string, req: string) {
    setChecked((prev) => {
      const list = prev[programId] ?? [];
      return {
        ...prev,
        [programId]: list.includes(req) ? list.filter((r) => r !== req) : [...list, req],
      };
    });
  }

  function apply(programId: string, requirements: string[]) {
    const list = checked[programId] ?? [];
    if (list.length < requirements.length) return;
    const program = db.programs.find((p) => p.id === programId);
    const res = applyToProgram(programId, list);
    setToast(res.message);
    setTimeout(() => setToast(""), 2600);
    if (res.ok) {
      setChecked((prev) => ({ ...prev, [programId]: [] }));
      if (program) setFeedback(program.name);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Citizen's Charter & programs"
        subtitle="Check requirements and apply to LGU and DOLE programs step by step."
      />

      {/* Tracker */}
      <section>
        <h3 className="mb-2 text-sm font-bold text-navy-900">My program applications</h3>
        {myApps.length === 0 ? (
          <div className="card-pad text-sm text-slate-500">
            No program applications yet. Choose a program below to start.
          </div>
        ) : (
          <div className="space-y-3">
            {myApps.map((pa) => {
              const program = db.programs.find((p) => p.id === pa.programId);
              const rejected = pa.status === "rejected";
              const stepIndex = rejected
                ? 1
                : PROGRAM_STATUS_FLOW.indexOf(pa.status as (typeof PROGRAM_STATUS_FLOW)[number]);
              return (
                <article key={pa.id} className="card-pad">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-navy-900">{program?.name ?? "Program"}</h4>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Submitted {new Date(pa.submittedAt).toLocaleDateString("en-PH")} ·{" "}
                        {program?.processingTime}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "badge ring-1",
                        rejected
                          ? "bg-rose-50 text-rose-700 ring-rose-200"
                          : pa.status === "completed"
                            ? "bg-gold-50 text-gold-700 ring-gold-200"
                            : "bg-navy-50 text-navy-700 ring-navy-200",
                      )}
                    >
                      {PROGRAM_STATUS_LABEL[pa.status]}
                    </span>
                  </div>
                  <div className="mt-4">
                    <Stepper
                      steps={PROGRAM_STATUS_FLOW.map((s) => PROGRAM_STATUS_LABEL[s])}
                      current={stepIndex}
                      rejected={rejected}
                    />
                  </div>
                  {pa.notes && (
                    <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <strong>PESO note:</strong> {pa.notes}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Programs */}
      <section>
        <h3 className="mb-2 text-sm font-bold text-navy-900">Available programs</h3>
        <div className="space-y-3">
          {db.programs
            .filter((p) => p.active)
            .map((program) => {
              const meta = CATEGORY_META[program.category];
              const isOpen = expanded === program.id;
              const list = checked[program.id] ?? [];
              const allChecked = list.length === program.requirements.length;
              return (
                <article key={program.id} className="card overflow-hidden">
                  <button
                    onClick={() => setExpanded(isOpen ? null : program.id)}
                    className="flex w-full items-start gap-3 p-4 text-left hover:bg-slate-50"
                  >
                    <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1", meta.cls)}>
                      <meta.icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-navy-900">{program.name}</span>
                        <span className={cn("badge ring-1", meta.cls)}>{meta.label}</span>
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                        {program.description}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {program.processingTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ListChecks className="h-3.5 w-3.5" /> {program.requirements.length} requirements
                        </span>
                      </span>
                    </span>
                    <ChevronDown
                      className={cn("mt-1 h-4 w-4 shrink-0 text-slate-400 transition", isOpen && "rotate-180")}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 p-4 sm:p-5">
                      <div className="grid gap-4 lg:grid-cols-2">
                        <div>
                          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-navy-800 uppercase">
                            <FileCheck2 className="h-3.5 w-3.5" /> Requirements checklist
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Tick each item you have ready, then submit.
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {program.requirements.map((req) => {
                              const on = list.includes(req);
                              return (
                                <li key={req}>
                                  <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50">
                                    <input
                                      type="checkbox"
                                      checked={on}
                                      onChange={() => toggle(program.id, req)}
                                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-500"
                                    />
                                    <span className={on ? "text-slate-500 line-through" : ""}>{req}</span>
                                  </label>
                                </li>
                              );
                            })}
                          </ul>
                          <button
                            onClick={() => apply(program.id, program.requirements)}
                            disabled={!allChecked}
                            className="btn-primary mt-3 w-full text-xs"
                          >
                            <Send className="h-3.5 w-3.5" /> Submit application
                          </button>
                          {!allChecked && (
                            <p className="mt-1.5 text-center text-[11px] text-slate-400">
                              Tick all {program.requirements.length} requirements to submit.
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="text-xs font-bold tracking-wide text-navy-800 uppercase">
                            Processing steps
                          </p>
                          <ol className="mt-2 space-y-2">
                            {program.steps.map((step, i) => (
                              <li key={step} className="flex gap-2 text-xs text-slate-600">
                                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy-50 text-[10px] font-bold text-navy-700">
                                  {i + 1}
                                </span>
                                <span className="leading-relaxed">{step}</span>
                              </li>
                            ))}
                          </ol>
                          <div className="mt-3 rounded-xl bg-gold-50 p-3 text-xs text-gold-900">
                            <p className="font-bold">Who can apply</p>
                            <ul className="mt-1 list-inside list-disc space-y-0.5 text-gold-800">
                              {program.eligibility.map((e) => (
                                <li key={e}>{e}</li>
                              ))}
                            </ul>
                          </div>
                          <p className="mt-2 text-[11px] text-slate-500">
                            <strong>Benefit:</strong> {program.benefits}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          {db.programs.length === 0 && (
            <EmptyState
              icon={Briefcase}
              title="No programs posted"
              description="PESO has not published programs yet. Check back soon."
            />
          )}
        </div>
      </section>

      {toast && <Toast message={toast} />}
      <FeedbackModal open={feedback !== null} service={feedback ?? ""} onClose={() => setFeedback(null)} />
    </div>
  );
}
