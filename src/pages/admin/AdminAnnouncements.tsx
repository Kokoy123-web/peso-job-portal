import { useState } from "react";
import { CalendarDays, MapPin, Megaphone, Plus, Trash2, X } from "lucide-react";
import { formatDate, useStore } from "../../lib/store";
import { PageHeader, Toast } from "../../components/ui";
import { BARANGAYS } from "../../lib/demoData";

const TYPES = [
  { value: "job_fair", label: "Job Fair" },
  { value: "training", label: "TESDA Training" },
  { value: "advisory", label: "Advisory" },
] as const;

export default function AdminAnnouncements() {
  const { db, saveAnnouncement, deleteAnnouncement } = useStore();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");

  const items = [...db.announcements].sort((a, b) => +new Date(b.eventDate) - +new Date(a.eventDate));

  return (
    <div>
      <PageHeader
        title="Job fair & training board"
        subtitle="Publish official PESO schedules and advisories to all residents."
        actions={
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> New announcement
          </button>
        }
      />

      <div className="grid gap-3 lg:grid-cols-2">
        {items.map((a) => (
          <article key={a.id} className="card-pad">
            <div className="flex items-start justify-between gap-2">
              <span
                className={
                  a.type === "job_fair"
                    ? "badge bg-emerald-50 text-emerald-700"
                    : a.type === "training"
                      ? "badge bg-navy-50 text-navy-700"
                      : "badge bg-amber-50 text-amber-800"
                }
              >
                {a.type === "job_fair" ? "Job Fair" : a.type === "training" ? "Training" : "Advisory"}
              </span>
              <button
                onClick={() => {
                  deleteAnnouncement(a.id);
                  setToast("Announcement removed.");
                  setTimeout(() => setToast(""), 2000);
                }}
                className="text-slate-400 hover:text-rose-600"
                aria-label="Delete announcement"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-2 text-sm font-bold text-navy-900">{a.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{a.content}</p>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(a.eventDate)}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {a.location}</span>
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="card-pad text-sm text-slate-500">No announcements yet.</p>}
      </div>

      {open && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/50 p-3 sm:p-6">
          <div className="mx-auto max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-navy-700" />
                <h2 className="text-base font-bold text-navy-900">New announcement</h2>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              className="space-y-3.5 p-5"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                saveAnnouncement({
                  title: String(f.get("title") ?? ""),
                  content: String(f.get("content") ?? ""),
                  eventDate: String(f.get("eventDate") ?? ""),
                  location: String(f.get("location") ?? ""),
                  type: String(f.get("type")) as "job_fair" | "training" | "advisory",
                });
                setOpen(false);
                setToast("Announcement published to the public board.");
                setTimeout(() => setToast(""), 3000);
              }}
            >
              <div>
                <label className="label">Title</label>
                <input name="title" className="input" placeholder="PESO Mega Job Fair: 1,200 local vacancies" required />
              </div>
              <div>
                <label className="label">Details</label>
                <textarea name="content" className="input min-h-24" placeholder="What to bring, who can join, and how to register." required />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Type</label>
                  <select name="type" className="input">
                    {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Event date</label>
                  <input name="eventDate" type="date" className="input" required />
                </div>
              </div>
              <div>
                <label className="label">Location</label>
                <input name="location" className="input" placeholder="Bunawan Municipal Gymnasium" required list="locations" />
                <datalist id="locations">
                  <option value="Bunawan Municipal Gymnasium" />
                  <option value="Municipal Hall" />
                  {BARANGAYS.map((b) => <option key={b} value={`Barangay ${b} Covered Court`} />)}
                </datalist>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-primary">Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
