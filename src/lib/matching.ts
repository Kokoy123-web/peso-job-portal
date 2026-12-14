import { EDUCATION_LEVELS, type EducationLevel, type Job, type SeekerProfile } from "./types";

const norm = (s: string) => s.trim().toLowerCase();

/** Percent of the job's required skills that the seeker already has. */
export function skillsMatchScore(seekerSkills: string[], requiredSkills: string[]): number {
  if (!requiredSkills.length) return 100;
  const owned = new Set(seekerSkills.map(norm));
  const hits = requiredSkills.filter((s) => owned.has(norm(s))).length;
  return Math.round((hits / requiredSkills.length) * 100);
}

export function matchedSkills(seekerSkills: string[], requiredSkills: string[]): string[] {
  const owned = new Set(seekerSkills.map(norm));
  return requiredSkills.filter((s) => owned.has(norm(s)));
}

export function missingSkills(seekerSkills: string[], requiredSkills: string[]): string[] {
  const owned = new Set(seekerSkills.map(norm));
  return requiredSkills.filter((s) => !owned.has(norm(s)));
}

export function highestEducation(profile?: SeekerProfile): EducationLevel | null {
  if (!profile?.education?.length) return null;
  let best: EducationLevel | null = null;
  let bestIdx = -1;
  for (const e of profile.education) {
    const idx = EDUCATION_LEVELS.indexOf(e.level);
    if (idx > bestIdx) {
      bestIdx = idx;
      best = e.level;
    }
  }
  return best;
}

function educationScore(profile: SeekerProfile | undefined, required: EducationLevel): number {
  const have = highestEducation(profile);
  if (!have) return 0;
  const hi = EDUCATION_LEVELS.indexOf(have);
  const req = EDUCATION_LEVELS.indexOf(required);
  if (hi >= req) return 100;
  // Partial credit for one level below the requirement.
  return hi === req - 1 ? 55 : Math.max(0, 20 - (req - hi) * 10);
}

/**
 * Weighted employer ranking score:
 * 60% skills match, 25% education fit, 15% barangay proximity.
 */
export function rankScore(
  profile: SeekerProfile | undefined,
  seekerBarangay: string,
  job: Job,
): number {
  const skills = skillsMatchScore(profile?.skills ?? [], job.requiredSkills);
  const edu = educationScore(profile, job.minEducation);
  const distance =
    norm(seekerBarangay) === norm(job.barangay) ? 100 : norm(seekerBarangay) ? 45 : 20;
  return Math.round(skills * 0.6 + edu * 0.25 + distance * 0.15);
}

export function matchLabel(score: number): { text: string; className: string } {
  if (score >= 80)
    return { text: "Excellent match", className: "bg-gold-50 text-gold-700 ring-gold-200" };
  if (score >= 55)
    return { text: "Good match", className: "bg-amber-50 text-amber-700 ring-amber-200" };
  if (score > 0)
    return { text: "Fair match", className: "bg-slate-100 text-slate-600 ring-slate-200" };
  return { text: "Skill gap", className: "bg-rose-50 text-rose-700 ring-rose-200" };
}

export const peso = (value: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(value);
