import { Link } from "react-router-dom";
import { MessageSquareHeart, Star, Users } from "lucide-react";
import { useStore } from "../../lib/store";
import { PageHeader, StatCard } from "../../components/ui";
import { cn } from "../../lib/cn";

export default function Satisfaction() {
  const { db } = useStore();
  const feedback = [...db.feedback].sort((a, b) => b.createdAt - a.createdAt);
  const total = feedback.length;
  const avg = total ? feedback.reduce((n, f) => n + f.rating, 0) / total : 0;

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: feedback.filter((f) => f.rating === star).length,
  }));
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  const byService = [...new Set(feedback.map((f) => f.service))].map((service) => {
    const items = feedback.filter((f) => f.service === service);
    return {
      service,
      count: items.length,
      avg: items.reduce((n, f) => n + f.rating, 0) / items.length,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer satisfaction (ARTA)"
        subtitle="Service ratings from the post-transaction survey. Target: at least 4.0 of 5."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Average rating"
          value={total ? avg.toFixed(2) : "—"}
          hint={total ? `${total} responses` : "No responses yet"}
          icon={Star}
          tone={avg >= 4 ? "gold" : avg >= 3 ? "amber" : "slate"}
        />
        <StatCard label="Responses" value={total} hint="All services" icon={MessageSquareHeart} tone="navy" />
        <StatCard
          label="Positive (4–5 stars)"
          value={total ? `${Math.round((feedback.filter((f) => f.rating >= 4).length / total) * 100)}%` : "—"}
          hint="Share of satisfied clients"
          icon={Users}
          tone="gold"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card-pad">
          <h3 className="text-sm font-bold text-navy-900">Rating distribution</h3>
          <div className="mt-3 space-y-2">
            {distribution.map((d) => (
              <div key={d.star} className="flex items-center gap-2">
                <span className="flex w-10 items-center gap-0.5 text-xs font-semibold text-slate-600">
                  {d.star} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                </div>
                <span className="w-8 text-right text-xs font-bold text-navy-800">{d.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card-pad lg:col-span-2">
          <h3 className="text-sm font-bold text-navy-900">Average by service</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {byService.map((s) => (
              <div key={s.service} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span className="text-xs font-semibold text-slate-700">{s.service}</span>
                <span className="flex items-center gap-1.5 text-xs">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <strong className="text-navy-900">{s.avg.toFixed(1)}</strong>
                  <span className="text-slate-400">({s.count})</span>
                </span>
              </div>
            ))}
            {byService.length === 0 && <p className="text-xs text-slate-500">No responses yet.</p>}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h3 className="text-sm font-bold text-navy-900">Feedback log</h3>
          <Link to="/admin/reports" className="text-[11px] font-bold text-navy-700 hover:underline">
            DOLE reports
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {feedback.map((f) => (
            <div key={f.id} className="flex items-start gap-3 px-5 py-3">
              <div className="flex shrink-0 items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={cn(
                      "h-3.5 w-3.5",
                      n <= f.rating ? "fill-amber-400 text-amber-400" : "text-slate-200",
                    )}
                  />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-navy-900">
                  {f.userName} · <span className="font-normal text-slate-500">{f.service}</span>
                </p>
                {f.comment && <p className="mt-0.5 text-xs text-slate-600">{f.comment}</p>}
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">
                {new Date(f.createdAt).toLocaleDateString("en-PH")}
              </span>
            </div>
          ))}
          {feedback.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No feedback submitted yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
