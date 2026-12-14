import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { seedDatabase } from "./demoData";
import { rankScore, skillsMatchScore } from "./matching";
import { documentSms, generalSms, payoutSms, referralSms, sendSms, interviewSms } from "./sms";
import type {
  Announcement,
  Application,
  ApplicationStatus,
  Database,
  EmployerProfile,
  Feedback,
  Job,
  NotificationPrefs,
  ProgramAppStatus,
  ProgramApplication,
  Referral,
  ReferralStatus,
  Role,
  SavedJob,
  SeekerProfile,
  SmsKind,
  User,
} from "./types";

const STORAGE_KEY = "peso-portal-db-v1";
const SESSION_KEY = "peso-portal-session-v1";

function loadDb(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed?.users?.length) {
        return {
          ...parsed,
          savedJobs: parsed.savedJobs ?? [],
          notifications: parsed.notifications ?? [],
          programs: parsed.programs?.length ? parsed.programs : seedDatabase().programs,
          programApplications: parsed.programApplications ?? [],
          referrals: parsed.referrals ?? [],
          feedback: parsed.feedback ?? [],
          smsOutbox: parsed.smsOutbox ?? [],
        };
      }
    }
  } catch {
    /* corrupt storage: fall back to seed */
  }
  return seedDatabase();
}

const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

interface StoreValue {
  db: Database;
  currentUser: User | null;
  currentSeekerProfile: SeekerProfile | undefined;
  currentEmployerProfile: EmployerProfile | undefined;
  signIn: (userId: string) => void;
  signOut: () => void;
  signUp: (input: {
    name: string;
    email: string;
    phone: string;
    role: Role;
    barangay: string;
    companyName?: string;
    password?: string;
    sex?: string;
    birthDate?: string;
    employmentStatus?: string;
    industry?: string;
    representativeName?: string;
    position?: string;
    contactNumber?: string;
    streetAddress?: string;
    businessBarangay?: string;
  }) => User;
  updateUser: (patch: Partial<Pick<User, "name" | "email" | "phone" | "barangay">>) => { ok: boolean; message: string };
  changePassword: (current: string, next: string) => { ok: boolean; message: string };
  saveNotificationPrefs: (prefs: Partial<NotificationPrefs>) => void;
  saveSeekerProfile: (patch: Partial<SeekerProfile>) => void;
  applyToJob: (job: Job) => { ok: boolean; message: string };
  withdrawApplication: (applicationId: string) => void;
  toggleSavedJob: (jobId: string) => { ok: boolean; message: string };
  saveEmployerProfile: (patch: Partial<EmployerProfile>) => void;
  saveJob: (job: Partial<Job> & { title: string }) => Job;
  closeJob: (jobId: string) => void;
  reopenJob: (jobId: string) => void;
  deleteJob: (jobId: string) => void;
  updateApplication: (
    applicationId: string,
    patch: Partial<Pick<Application, "status" | "interviewDate" | "interviewNotes">>,
  ) => void;
  setVerification: (employerUserId: string, status: EmployerProfile["verificationStatus"]) => void;
  saveAnnouncement: (input: Omit<Announcement, "id" | "adminId" | "createdAt">) => void;
  deleteAnnouncement: (id: string) => void;
  resetDemoData: () => void;
  applyToProgram: (programId: string, checklist: string[]) => { ok: boolean; message: string };
  advanceProgramApplication: (applicationId: string, status: ProgramAppStatus, notes?: string) => void;
  logEligibilityCheck: () => void;
  addFeedback: (input: { service: string; rating: number; comment: string }) => void;
  createReferral: (applicationId: string) => Referral | null;
  updateReferralByCode: (code: string, status: ReferralStatus) => { ok: boolean; message: string; referral?: Referral };
  sendTestSms: (userId: string, kind: SmsKind, message: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database>(loadDb);
  const [sessionId, setSessionId] = useState<string | null>(() =>
    localStorage.getItem(SESSION_KEY),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, [db]);

  useEffect(() => {
    if (sessionId) localStorage.setItem(SESSION_KEY, sessionId);
    else localStorage.removeItem(SESSION_KEY);
  }, [sessionId]);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === sessionId) ?? null,
    [db.users, sessionId],
  );

  const currentSeekerProfile = useMemo(
    () => db.seekerProfiles.find((p) => p.userId === sessionId),
    [db.seekerProfiles, sessionId],
  );

  const currentEmployerProfile = useMemo(
    () => db.employerProfiles.find((p) => p.userId === sessionId),
    [db.employerProfiles, sessionId],
  );

  const signIn = useCallback((userId: string) => setSessionId(userId), []);
  const signOut = useCallback(() => setSessionId(null), []);

  const queueSms = useCallback(
    (prev: Database, userId: string, kind: SmsKind, message: string): Database["smsOutbox"] => {
      const user = prev.users.find((u) => u.id === userId);
      if (!user) return prev.smsOutbox;
      const payload = sendSms({ kind, userId, phone: user.phone, message });
      if (!payload) return prev.smsOutbox;
      return [
        ...prev.smsOutbox,
        { id: uid("sms"), ...payload, status: "queued" as const, createdAt: Date.now() },
      ];
    },
    [],
  );

  const signUp: StoreValue["signUp"] = useCallback((input) => {
    const ADMIN_EMAILS = ["admin@peso-bunawan.gov.ph"];
    const email = input.email.trim().toLowerCase();
    const role: Role = ADMIN_EMAILS.includes(email) ? "peso_admin" : input.role;
    const user: User = {
      id: uid("u"),
      name: input.name.trim(),
      email,
      phone: input.phone.trim(),
      role,
      municipality: "Bunawan, Agusan del Sur",
      barangay: input.barangay,
      createdAt: Date.now(),
      password: input.password || undefined,
      notifications: { jobAlerts: true, interviewReminders: true, advisoryDigest: true },
    };
    setDb((prev) => {
      const next: Database = { ...prev, users: [...prev.users, user] };
      if (role === "job_seeker") {
        next.seekerProfiles = [
          ...prev.seekerProfiles,
          {
            userId: user.id,
            bio: "",
            address: "",
            birthDate: input.birthDate?.trim() || "",
            sex: input.sex?.trim() || "",
            employmentStatus: input.employmentStatus?.trim() || "",
            education: [],
            experience: [],
            skills: [],
            certifications: [],
            updatedAt: Date.now(),
          },
        ];
      }
      if (role === "employer") {
        const bBarangay = input.businessBarangay?.trim() || input.barangay;
        next.employerProfiles = [
          ...prev.employerProfiles,
          {
            userId: user.id,
            companyName: input.companyName?.trim() || user.name,
            industry: input.industry?.trim() || "Others",
            representativeName: input.representativeName?.trim() || user.name,
            position: input.position?.trim() || "",
            contactNumber: input.contactNumber?.trim() || input.phone.trim(),
            streetAddress: input.streetAddress?.trim() || "",
            address: input.streetAddress?.trim() || "",
            barangay: bBarangay,
            municipality: user.municipality,
            description: "",
            verificationStatus: "pending",
            updatedAt: Date.now(),
          },
        ];
      }
      const welcomeNotif = {
        id: uid("n"),
        userId: user.id,
        title: "Welcome to PESO Bunawan",
        body: "Your account is ready. Complete your profile to get matched with local jobs.",
        type: "welcome" as const,
        read: false,
        createdAt: Date.now(),
      };
      next.notifications = [...(prev.notifications ?? []), welcomeNotif];
      if (role === "employer") {
        prev.users
          .filter((u) => u.role === "peso_admin")
          .forEach((admin) => {
            next.notifications = [
              ...next.notifications,
              {
                id: uid("n"),
                userId: admin.id,
                title: "New employer for verification",
                body: `${input.companyName?.trim() || user.name} registered and needs PESO verification.`,
                type: "employer_pending" as const,
                read: false,
                createdAt: Date.now(),
              },
            ];
          });
      }
      return next;
    });
    setSessionId(user.id);
    return user;
  }, []);

  const updateUser: StoreValue["updateUser"] = useCallback(
    (patch) => {
      if (!currentUser) return { ok: false, message: "Sign in first." };
      const email = patch.email?.trim().toLowerCase();
      if (email && db.users.some((u) => u.id !== currentUser.id && u.email.toLowerCase() === email)) {
        return { ok: false, message: "That email is already used by another account." };
      }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                ...patch,
                name: patch.name?.trim() || u.name,
                email: email || u.email,
                phone: patch.phone?.trim() ?? u.phone,
              }
            : u,
        ),
      }));
      return { ok: true, message: "Account details saved." };
    },
    [currentUser, db.users],
  );

  const changePassword: StoreValue["changePassword"] = useCallback(
    (current, next) => {
      if (!currentUser) return { ok: false, message: "Sign in first." };
      if (currentUser.password && currentUser.password !== current) {
        return { ok: false, message: "Current password is not correct." };
      }
      if (next.length < 6) return { ok: false, message: "Use at least 6 characters." };
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, password: next } : u)),
      }));
      return { ok: true, message: "Password updated. Use it on your next login." };
    },
    [currentUser],
  );

  const saveNotificationPrefs: StoreValue["saveNotificationPrefs"] = useCallback(
    (prefs) => {
      if (!currentUser) return;
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                notifications: {
                  jobAlerts: true,
                  interviewReminders: true,
                  advisoryDigest: true,
                  ...u.notifications,
                  ...prefs,
                },
              }
            : u,
        ),
      }));
    },
    [currentUser],
  );

  const saveSeekerProfile: StoreValue["saveSeekerProfile"] = useCallback(
    (patch) => {
      if (!currentUser) return;
      setDb((prev) => {
        const exists = prev.seekerProfiles.some((p) => p.userId === currentUser.id);
        const base: SeekerProfile = exists
          ? (prev.seekerProfiles.find((p) => p.userId === currentUser.id) as SeekerProfile)
          : {
              userId: currentUser.id,
              bio: "",
              address: "",
              birthDate: "",
              education: [],
              experience: [],
              skills: [],
              certifications: [],
              updatedAt: Date.now(),
            };
        const merged = { ...base, ...patch, updatedAt: Date.now() };
        return {
          ...prev,
          seekerProfiles: exists
            ? prev.seekerProfiles.map((p) => (p.userId === currentUser.id ? merged : p))
            : [...prev.seekerProfiles, merged],
        };
      });
    },
    [currentUser],
  );

  const applyToJob: StoreValue["applyToJob"] = useCallback(
    (job) => {
      if (!currentUser) return { ok: false, message: "Sign in first." };
      const profile = db.seekerProfiles.find((p) => p.userId === currentUser.id);
      if (!profile || !profile.skills.length) {
        return { ok: false, message: "Complete your profile and add skills before applying." };
      }
      const employer = db.employerProfiles.find((e) => e.userId === job.employerId);
      if (employer?.verificationStatus !== "verified") {
        return { ok: false, message: "This employer is not yet verified by PESO." };
      }
      if (db.applications.some((a) => a.jobId === job.id && a.seekerId === currentUser.id)) {
        return { ok: false, message: "You already applied to this job." };
      }
      const application: Application = {
        id: uid("a"),
        jobId: job.id,
        seekerId: currentUser.id,
        employerId: job.employerId,
        matchScore: skillsMatchScore(profile.skills, job.requiredSkills),
        status: "pending",
        appliedAt: Date.now(),
      };
      setDb((prev) => ({ ...prev, applications: [...prev.applications, application] }));
      return { ok: true, message: "Application sent with your PESO profile resume." };
    },
    [currentUser, db.seekerProfiles, db.applications, db.employerProfiles],
  );

  const toggleSavedJob: StoreValue["toggleSavedJob"] = useCallback(
    (jobId) => {
      if (!currentUser) return { ok: false, message: "Sign in first." };
      const existing = db.savedJobs.find(
        (s) => s.seekerId === currentUser.id && s.jobId === jobId,
      );
      if (existing) {
        setDb((prev) => ({
          ...prev,
          savedJobs: prev.savedJobs.filter((s) => s.id !== existing.id),
        }));
        return { ok: true, message: "Removed from saved jobs." };
      }
      const saved: SavedJob = {
        id: uid("s"),
        seekerId: currentUser.id,
        jobId,
        savedAt: Date.now(),
      };
      setDb((prev) => ({ ...prev, savedJobs: [...prev.savedJobs, saved] }));
      return { ok: true, message: "Saved. Find it under Saved jobs." };
    },
    [currentUser, db.savedJobs],
  );

  const withdrawApplication = useCallback((applicationId: string) => {
    setDb((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== applicationId),
    }));
  }, []);

  const saveEmployerProfile: StoreValue["saveEmployerProfile"] = useCallback(
    (patch) => {
      if (!currentUser) return;
      setDb((prev) => {
        const exists = prev.employerProfiles.find((p) => p.userId === currentUser.id);
        if (!exists) {
          const created: EmployerProfile = {
            userId: currentUser.id,
            companyName: currentUser.name,
            industry: "Others",
            address: "",
            barangay: currentUser.barangay,
            municipality: currentUser.municipality,
            description: "",
            verificationStatus: "pending",
            updatedAt: Date.now(),
            ...patch,
          };
          return { ...prev, employerProfiles: [...prev.employerProfiles, created] };
        }
        return {
          ...prev,
          employerProfiles: prev.employerProfiles.map((p) =>
            p.userId === currentUser.id ? { ...p, ...patch, updatedAt: Date.now() } : p,
          ),
        };
      });
    },
    [currentUser],
  );

  const saveJob: StoreValue["saveJob"] = useCallback(
    (input) => {
      const existing = input.id ? db.jobs.find((j) => j.id === input.id) : undefined;
      const job: Job = {
        id: existing?.id ?? uid("j"),
        employerId: existing?.employerId ?? input.employerId ?? "",
        title: input.title,
        description: input.description ?? "",
        category: input.category ?? "Others",
        employmentType: input.employmentType ?? "Full-time",
        salaryMin: input.salaryMin ?? 0,
        salaryMax: input.salaryMax ?? 0,
        barangay: input.barangay ?? "",
        municipality: input.municipality ?? "Municipality of Bunawan",
        requiredSkills: input.requiredSkills ?? [],
        minEducation: input.minEducation ?? "High School",
        experienceLevel: input.experienceLevel ?? "Entry level",
        slots: input.slots ?? 1,
        status: input.status ?? "open",
        createdAt: existing?.createdAt ?? Date.now(),
      };
      setDb((prev) => ({
        ...prev,
        jobs: existing ? prev.jobs.map((j) => (j.id === job.id ? job : j)) : [...prev.jobs, job],
      }));
      return job;
    },
    [db.jobs],
  );

  const closeJob = useCallback((jobId: string) => {
    setDb((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status: "closed" } : j)),
    }));
  }, []);

  const reopenJob = useCallback((jobId: string) => {
    setDb((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status: "open" } : j)),
    }));
  }, []);

  const deleteJob = useCallback((jobId: string) => {
    setDb((prev) => ({
      ...prev,
      jobs: prev.jobs.filter((j) => j.id !== jobId),
      applications: prev.applications.filter((a) => a.jobId !== jobId),
    }));
  }, []);

  const updateApplication: StoreValue["updateApplication"] = useCallback((applicationId, patch) => {
    setDb((prev) => {
      const target = prev.applications.find((a) => a.id === applicationId);
      let smsOutbox = prev.smsOutbox;
      if (target && patch.status === "interview" && patch.interviewDate) {
        const job = prev.jobs.find((j) => j.id === target.jobId);
        smsOutbox = queueSms(
          prev,
          target.seekerId,
          "interview",
          interviewSms(job?.title ?? "your application", patch.interviewDate),
        );
      }
      return {
        ...prev,
        smsOutbox,
        applications: prev.applications.map((a) =>
          a.id === applicationId ? { ...a, ...patch } : a,
        ),
      };
    });
  }, [queueSms]);

  const setVerification: StoreValue["setVerification"] = useCallback((employerUserId, status) => {
    setDb((prev) => ({
      ...prev,
      employerProfiles: prev.employerProfiles.map((p) =>
        p.userId === employerUserId ? { ...p, verificationStatus: status, updatedAt: Date.now() } : p,
      ),
    }));
  }, []);

  const saveAnnouncement: StoreValue["saveAnnouncement"] = useCallback(
    (input) => {
      setDb((prev) => ({
        ...prev,
        announcements: [
          {
            ...input,
            id: uid("an"),
            adminId: currentUser?.id ?? "u_admin_1",
            createdAt: Date.now(),
          },
          ...prev.announcements,
        ],
      }));
    },
    [currentUser],
  );

  const deleteAnnouncement = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== id) }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = seedDatabase();
    setDb(fresh);
    setSessionId(null);
  }, []);

  const applyToProgram: StoreValue["applyToProgram"] = useCallback(
    (programId, checklist) => {
      if (!currentUser) return { ok: false, message: "Sign in first." };
      const program = db.programs.find((p) => p.id === programId);
      if (!program) return { ok: false, message: "Program not found." };
      const active = db.programApplications.some(
        (pa) =>
          pa.seekerId === currentUser.id &&
          pa.programId === programId &&
          pa.status !== "rejected" &&
          pa.status !== "completed",
      );
      if (active)
        return { ok: false, message: "You already have an active application for this program." };
      const app: ProgramApplication = {
        id: uid("pa"),
        programId,
        seekerId: currentUser.id,
        status: "submitted",
        checklist,
        submittedAt: Date.now(),
        updatedAt: Date.now(),
      };
      setDb((prev) => ({
        ...prev,
        programApplications: [...prev.programApplications, app],
        smsOutbox: queueSms(
          prev,
          currentUser.id,
          "general",
          generalSms(`We received your ${program.name} application. Track it in Programs.`),
        ),
      }));
      return { ok: true, message: `Application submitted for ${program.name}.` };
    },
    [currentUser, db.programs, db.programApplications, queueSms],
  );

  const advanceProgramApplication: StoreValue["advanceProgramApplication"] = useCallback(
    (applicationId, status, notes) => {
      setDb((prev) => {
        const target = prev.programApplications.find((pa) => pa.id === applicationId);
        let smsOutbox = prev.smsOutbox;
        if (target) {
          const program = prev.programs.find((p) => p.id === target.programId);
          const name = program?.name ?? "your program";
          if (status === "approved" || status === "verification") {
            smsOutbox = queueSms(prev, target.seekerId, "document", documentSms(name));
          }
          if (status === "payout") {
            smsOutbox = queueSms(
              prev,
              target.seekerId,
              "payout",
              payoutSms(name, new Date(Date.now() + 3 * 86_400_000).toLocaleDateString("en-PH")),
            );
          }
        }
        return {
          ...prev,
          smsOutbox,
          programApplications: prev.programApplications.map((pa) =>
            pa.id === applicationId ? { ...pa, status, notes: notes ?? pa.notes, updatedAt: Date.now() } : pa,
          ),
        };
      });
    },
    [queueSms],
  );

  const logEligibilityCheck = useCallback(() => {
    // Placeholder hook for analytics. Kept separate from feedback data.
  }, []);

  const addFeedback: StoreValue["addFeedback"] = useCallback(
    ({ service, rating, comment }) => {
      if (!currentUser) return;
      const entry: Feedback = {
        id: uid("fb"),
        userId: currentUser.id,
        userName: currentUser.name,
        service,
        rating: Math.min(5, Math.max(1, Math.round(rating))),
        comment: comment.trim(),
        createdAt: Date.now(),
      };
      setDb((prev) => ({ ...prev, feedback: [entry, ...prev.feedback] }));
    },
    [currentUser],
  );

  const createReferral: StoreValue["createReferral"] = useCallback(
    (applicationId) => {
      const existing = db.referrals.find((r) => r.applicationId === applicationId);
      if (existing) return existing;
      const app = db.applications.find((a) => a.id === applicationId);
      if (!app) return null;
      const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
      const referral: Referral = {
        id: uid("ref"),
        code: `PESO-${new Date().getFullYear()}-${rand}`,
        applicationId,
        seekerId: app.seekerId,
        employerId: app.employerId,
        jobId: app.jobId,
        status: "issued",
        issuedAt: Date.now(),
        updatedAt: Date.now(),
      };
      setDb((prev) => ({
        ...prev,
        referrals: [...prev.referrals, referral],
        smsOutbox: queueSms(prev, app.seekerId, "referral", referralSms(referral.code)),
      }));
      return referral;
    },
    [db.referrals, db.applications, queueSms],
  );

  const updateReferralByCode: StoreValue["updateReferralByCode"] = useCallback(
    (code, status) => {
      const referral = db.referrals.find(
        (r) => r.code.toUpperCase() === code.trim().toUpperCase(),
      );
      if (!referral) return { ok: false, message: "Referral slip not found." };
      const appStatus =
        status === "hired" ? "hired" : status === "rejected" ? "rejected" : status === "interviewed" ? "interview" : undefined;
      setDb((prev) => ({
        ...prev,
        referrals: prev.referrals.map((r) =>
          r.id === referral.id ? { ...r, status, updatedAt: Date.now() } : r,
        ),
        applications: appStatus
          ? prev.applications.map((a) =>
              a.id === referral.applicationId ? { ...a, status: appStatus } : a,
            )
          : prev.applications,
      }));
      return { ok: true, message: "Hiring status updated.", referral: { ...referral, status } };
    },
    [db.referrals],
  );

  const sendTestSms: StoreValue["sendTestSms"] = useCallback(
    (userId, kind, message) => {
      setDb((prev) => ({ ...prev, smsOutbox: queueSms(prev, userId, kind, message) }));
    },
    [queueSms],
  );

  const value: StoreValue = {
    db,
    currentUser,
    currentSeekerProfile,
    currentEmployerProfile,
    signIn,
    signOut,
    signUp,
    updateUser,
    changePassword,
    saveNotificationPrefs,
    saveSeekerProfile,
    applyToJob,
    withdrawApplication,
    toggleSavedJob,
    saveEmployerProfile,
    saveJob,
    closeJob,
    reopenJob,
    deleteJob,
    updateApplication,
    setVerification,
    saveAnnouncement,
    deleteAnnouncement,
    resetDemoData,
    applyToProgram,
    advanceProgramApplication,
    logEligibilityCheck,
    addFeedback,
    createReferral,
    updateReferralByCode,
    sendTestSms,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function publicJobs(db: Database): Job[] {
  const verified = new Set(
    db.employerProfiles.filter((e) => e.verificationStatus === "verified").map((e) => e.userId),
  );
  return db.jobs
    .filter((j) => j.status === "open" && verified.has(j.employerId))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function employerById(db: Database, employerId: string): EmployerProfile | undefined {
  return db.employerProfiles.find((e) => e.userId === employerId);
}

export function userById(db: Database, id: string): User | undefined {
  return db.users.find((u) => u.id === id);
}

export function rankedApplications(db: Database, job: Job) {
  return db.applications
    .filter((a) => a.jobId === job.id)
    .map((a) => {
      const user = userById(db, a.seekerId);
      const profile = db.seekerProfiles.find((p) => p.userId === a.seekerId);
      const score = rankScore(profile, user?.barangay ?? "", job);
      return { application: a, user, profile, job, score, storedScore: a.matchScore };
    })
    .sort((a, b) => b.score - a.score);
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const body = rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? "");
          return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(","),
    )
    .join("\n");
  const blob = new Blob([body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function relativeTime(ts: number) {
  const diff = Date.now() - ts;
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

export function formatDate(value?: string | number) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });
}

export function formatDateTime(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export type { ApplicationStatus };
