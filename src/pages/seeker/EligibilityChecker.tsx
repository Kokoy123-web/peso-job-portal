import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import { useStore } from "../../lib/store";
import { PageHeader } from "../../components/ui";
import { checkEligibility, type EligibilityInput } from "../../lib/eligibility";
import { cn } from "../../lib/cn";

const STUDENT_STATUS = ["Student", "Fresh graduate", "Graduate", "Not studying"];
const EMPLOYMENT = ["Unemployed", "Employed", "Displaced worker"];

export default function EligibilityChecker() {
  const { db, logEligibilityCheck } = useStore();
  const [form, setForm] = useState<EligibilityInput>({
    age: 18,
    studentStatus: "Student",
    employmentStatus: "Unemployed",
    householdIncome: 12000,
  });
  const [submitted, setSubmitted] = useState(false);

  const results = submitted ? checkEligibility(form, db.programs) : [];
  const eligible = results.filter((r) => r.eligible);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Program eligibility checker"
        subtitle="Answer four quick questions. PESO will suggest programs you can apply for."
      />

      <div className="grid gap-5 lg:grid-cols-5">
        <form
          className="card-pad lg:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
            logEligibilityCheck();
          }}
        >
          <p className="text-sm font-bold text-navy-900">Your quick profile</p>
          <p className="mt-0.5 text-xs text-slate-500">No documents needed for this check.</p>

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="el-age" className="label">Age</label>
              <input
                id="el-age"
                type="number"
                min={15}
                max={65}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                className="input"
                required
              />
            </div>
            <div>
              <label htmlFor="el-student" className="label">Student status</label>
              <select
                id="el-student"
                value={form.studentStatus}
                onChange={(e) => setForm({ ...form, studentStatus: e.target.value })}
                className="input"
              >
                {STUDENT_STATUS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="el-emp" className="label">Employment status</label>
              <select
                id="el-emp"
                value={form.employmentStatus}
                onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })}
                className="input"
              >
                {EMPLOYMENT.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="el-income" className="label">Monthly household income (PHP)</label>
              <input
                id="el-income"
                type="number"
                min={0}
                step={1000}
                value={form.householdIncome}
                onChange={(e) => setForm({ ...form, householdIncome: Number(e.target.value) })}
                className="input"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary mt-4 w-full">
            <Sparkles className="h-4 w-4" /> Check my eligibility
          </button>
        </form>

        <div className="lg:col-span-3">
          {!submitted ? (
            <div className="card-pad flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-50 text-navy-700">
                <Sparkles className="h-6 w-6" />
              </span>
              <h3 className="mt-3 text-base font-bold text-navy-900">See which programs fit you</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Fill in the form. We match your age, student status, employment status, and income to
                the Citizen's Charter rules.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl bg-gold-50 px-4 py-3 text-sm text-gold-900">
                <strong>{eligible.length}</strong> program{eligible.length === 1 ? "" : "s"} match your
                profile.
              </div>
              {results.map(({ program, eligible: ok, reasons }) => (
                <article
                  key={program.id}
                  className={cn(
                    "card-pad",
                    ok ? "border-gold-200" : "border-slate-200 opacity-80",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-navy-900">{program.name}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{program.agency}</p>
                    </div>
                    <span
                      className={cn(
                        "badge shrink-0 ring-1",
                        ok
                          ? "bg-gold-50 text-gold-700 ring-gold-200"
                          : "bg-slate-100 text-slate-500 ring-slate-200",
                      )}
                    >
                      {ok ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Eligible
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Not yet
                        </>
                      )}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {reasons.map((r) => (
                      <li key={r} className="flex items-start gap-1.5 text-xs text-slate-600">
                        <span
                          className={cn(
                            "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                            ok ? "bg-gold-500" : "bg-slate-300",
                          )}
                        />
                        {r}
                      </li>
                    ))}
                  </ul>
                  {ok && (
                    <Link
                      to="/seeker/programs"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-navy-700 hover:underline"
                    >
                      Go to requirements and apply <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
