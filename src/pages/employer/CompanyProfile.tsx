import { useState } from "react";
import { BadgeCheck, Building2, FileText, Save, ShieldCheck, Upload, X } from "lucide-react";
import { useStore } from "../../lib/store";
import { PageHeader, Toast } from "../../components/ui";
import { BARANGAYS } from "../../lib/demoData";
import { JOB_CATEGORIES } from "../../lib/types";

export default function CompanyProfile() {
  const { currentUser, currentEmployerProfile, saveEmployerProfile } = useStore();
  const [toast, setToast] = useState("");
  const [permitName, setPermitName] = useState(currentEmployerProfile?.permitFileName ?? "");
  const [viewingPermit, setViewingPermit] = useState(false);

  if (!currentUser) return null;
  const status = currentEmployerProfile?.verificationStatus ?? "pending";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    saveEmployerProfile({
      companyName: String(form.get("companyName") ?? ""),
      industry: String(form.get("industry") ?? "Others"),
      address: String(form.get("address") ?? ""),
      barangay: String(form.get("barangay") ?? ""),
      description: String(form.get("description") ?? ""),
      permitFileName: permitName || undefined,
      permitStorageId: permitName ? `local:${permitName}` : undefined,
      verificationStatus: permitName && status === "rejected" ? "pending" : status,
    });
    setToast("Company profile saved. PESO will review any new documents.");
    setTimeout(() => setToast(""), 3000);
  }

  return (
    <div>
      <PageHeader
        title="Company profile"
        subtitle="PESO checks these details before your vacancies go live."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card-pad space-y-3.5 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-navy-700" />
            <h3 className="text-sm font-bold text-navy-900">Business details</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Registered business name</label>
              <input name="companyName" className="input" defaultValue={currentEmployerProfile?.companyName ?? currentUser.name} required />
            </div>
            <div>
              <label className="label">Industry</label>
              <select name="industry" className="input" defaultValue={currentEmployerProfile?.industry ?? "Others"}>
                {JOB_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Barangay</label>
              <select name="barangay" className="input" defaultValue={currentEmployerProfile?.barangay ?? currentUser.barangay}>
                {BARANGAYS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Business address</label>
              <input name="address" className="input" defaultValue={currentEmployerProfile?.address ?? ""} placeholder="Purok 2, National Highway" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">About the business</label>
              <textarea name="description" className="input min-h-24" defaultValue={currentEmployerProfile?.description ?? ""} placeholder="What the business does, size, and work culture." />
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 p-4">
            <p className="text-xs font-bold text-navy-900">Business permit (DTI / SEC / Mayor's permit)</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Upload a clear scan or photo. Files are stored in Convex File Storage.
            </p>
            {permitName ? (
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                <FileText className="h-4 w-4 text-navy-600" />
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700">{permitName}</span>
                <button type="button" onClick={() => setViewingPermit(true)} className="text-[11px] font-bold text-navy-700 hover:underline">
                  View
                </button>
                <button type="button" onClick={() => { setPermitName(""); saveEmployerProfile({ permitFileName: undefined, permitStorageId: undefined, verificationStatus: "pending" }); }} aria-label="Remove permit">
                  <X className="h-4 w-4 text-slate-400 hover:text-rose-600" />
                </button>
              </div>
            ) : (
              <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-xs font-semibold text-navy-800 hover:bg-slate-100">
                <Upload className="h-4 w-4" /> Choose permit file (PDF or photo)
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setPermitName(file.name);
                      saveEmployerProfile({ permitFileName: file.name, permitStorageId: `local:${file.name}`, verificationStatus: "pending" });
                      setToast(`${file.name} attached and queued for PESO review.`);
                      setTimeout(() => setToast(""), 3000);
                    }
                  }}
                />
              </label>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button className="btn-primary" type="submit">
              <Save className="h-4 w-4" /> Save company profile
            </button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="card-pad">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">PESO verification</p>
            <div className="mt-2">
              {status === "verified" && (
                <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                  <p className="flex items-center gap-1.5 text-sm font-bold"><BadgeCheck className="h-4 w-4" /> Verified employer</p>
                  <p className="mt-1">Your vacancies are live and visible to job seekers.</p>
                </div>
              )}
              {status === "pending" && (
                <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  <p className="flex items-center gap-1.5 text-sm font-bold"><ShieldCheck className="h-4 w-4" /> Under review</p>
                  <p className="mt-1">PESO staff will check your business permit. This is usually done within 2 working days.</p>
                </div>
              )}
              {status === "rejected" && (
                <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-900">
                  <p className="text-sm font-bold">Verification rejected</p>
                  <p className="mt-1">Upload a clear, valid business permit and save again to resubmit.</p>
                </div>
              )}
            </div>
            <ul className="mt-3 space-y-1.5 text-[11px] text-slate-600">
              <li>• Business name must match the permit.</li>
              <li>• Permit must be valid for the current year.</li>
              <li>• PESO may call your registered number.</li>
            </ul>
          </div>

          <div className="card-pad">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Account contact</p>
            <p className="mt-2 text-sm font-semibold text-navy-900">{currentUser.name}</p>
            <p className="text-xs text-slate-500">{currentUser.email}</p>
            <p className="text-xs text-slate-500">{currentUser.phone}</p>
            <p className="mt-1 text-xs text-slate-500">Brgy. {currentUser.barangay}, Bunawan</p>
          </div>
        </div>
      </div>

      {viewingPermit && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/60 p-4" onClick={() => setViewingPermit(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-navy-900">Business permit preview</p>
              <button onClick={() => setViewingPermit(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
              <FileText className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-2 text-xs font-semibold text-slate-700">{permitName}</p>
              <p className="mt-1 text-[11px] text-slate-500">
                In production this file opens from Convex Storage with a signed URL.
              </p>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
