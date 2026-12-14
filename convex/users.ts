import { ConvexError, v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

const educationLevel = v.union(
  v.literal("Elementary"),
  v.literal("High School"),
  v.literal("Senior High School"),
  v.literal("Vocational / TESDA"),
  v.literal("Bachelor's Degree"),
  v.literal("Master's Degree"),
  v.literal("Doctorate"),
);

/** Resolve the signed-in user row, or null when unauthenticated. */
export async function currentUser(ctx: QueryCtx | MutationCtx): Promise<Doc<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  return await ctx.db.get(userId);
}

export async function requireUser(ctx: QueryCtx | MutationCtx): Promise<Doc<"users">> {
  const user = await currentUser(ctx);
  if (!user) throw new ConvexError("Sign in to continue.");
  return user;
}

export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  role: Doc<"users">["role"],
): Promise<Doc<"users">> {
  const user = await requireUser(ctx);
  if (user.role !== role) throw new ConvexError(`Only ${role} accounts can do this.`);
  return user;
}

/** Current user plus their seeker profile (if any). */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return null;
    const seekerProfile =
      user.role === "job_seeker" ? await ctx.db.query("seekerProfiles").withIndex("by_user", (q) => q.eq("userId", user._id)).unique() : null;
    const employerProfile =
      user.role === "employer" ? await ctx.db.query("employerProfiles").withIndex("by_user", (q) => q.eq("userId", user._id)).unique() : null;
    return { user, seekerProfile, employerProfile };
  },
});

/**
 * Creates or updates the `users` row for a signed-in identity.
 * Call after sign-up to pick the role (job_seeker or employer).
 */
export const upsertUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    role: v.union(v.literal("job_seeker"), v.literal("employer")),
    municipality: v.string(),
    barangay: v.string(),
    companyName: v.optional(v.string()),
    industry: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("Sign in to continue.");

    const existing = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    const now = Date.now();
    let userId: Id<"users">;

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        email: args.email,
        phone: args.phone,
        municipality: args.municipality,
        barangay: args.barangay,
      });
      userId = existing._id;
    } else {
      userId = await ctx.db.insert("users", {
        name: args.name,
        email: args.email,
        phone: args.phone,
        role: args.role,
        municipality: args.municipality,
        barangay: args.barangay,
        createdAt: now,
        tokenIdentifier: identity.tokenIdentifier,
      });
    }

    if (args.role === "job_seeker") {
      const profile = await ctx.db.query("seekerProfiles").withIndex("by_user", (q) => q.eq("userId", userId)).unique();
      if (!profile) {
        await ctx.db.insert("seekerProfiles", {
          userId,
          bio: "",
          address: "",
          birthDate: "",
          education: [],
          experience: [],
          skills: [],
          certifications: [],
          updatedAt: now,
        });
      }
    }

    if (args.role === "employer") {
      const profile = await ctx.db.query("employerProfiles").withIndex("by_user", (q) => q.eq("userId", userId)).unique();
      if (!profile) {
        await ctx.db.insert("employerProfiles", {
          userId,
          companyName: args.companyName ?? args.name,
          industry: args.industry ?? "Others",
          address: "",
          barangay: args.barangay,
          municipality: args.municipality,
          description: "",
          verificationStatus: "pending",
          updatedAt: now,
        });
      }
    }

    return userId;
  },
});

const educationEntry = v.object({
  id: v.string(),
  level: educationLevel,
  school: v.string(),
  course: v.string(),
  yearGraduated: v.string(),
});

const experienceEntry = v.object({
  id: v.string(),
  company: v.string(),
  position: v.string(),
  startYear: v.string(),
  endYear: v.string(),
  description: v.string(),
});

/** Create or update the job seeker's profile resume. */
export const saveSeekerProfile = mutation({
  args: {
    bio: v.string(),
    address: v.string(),
    birthDate: v.string(),
    education: v.array(educationEntry),
    experience: v.array(experienceEntry),
    skills: v.array(v.string()),
    certifications: v.array(v.string()),
    uploadedResumeId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, "job_seeker");
    const existing = await ctx.db.query("seekerProfiles").withIndex("by_user", (q) => q.eq("userId", user._id)).unique();
    const payload = { ...args, updatedAt: Date.now() };
    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }
    return await ctx.db.insert("seekerProfiles", { userId: user._id, ...payload });
  },
});

/** Create or update the employer company profile. */
export const saveEmployerProfile = mutation({
  args: {
    companyName: v.string(),
    industry: v.string(),
    address: v.string(),
    barangay: v.string(),
    municipality: v.string(),
    description: v.string(),
    permitStorageId: v.optional(v.id("_storage")),
    permitFileName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, "employer");
    const existing = await ctx.db.query("employerProfiles").withIndex("by_user", (q) => q.eq("userId", user._id)).unique();
    if (existing) {
      // New documents always return the account to the PESO review queue.
      await ctx.db.patch(existing._id, {
        ...args,
        verificationStatus: "pending",
        updatedAt: Date.now(),
      });
      return existing._id;
    }
    return await ctx.db.insert("employerProfiles", {
      userId: user._id,
      ...args,
      verificationStatus: "pending",
      updatedAt: Date.now(),
    });
  },
});

/** Admin only: paginated list of job seekers in the municipality. */
export const listSeekers = query({
  args: { municipality: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireRole(ctx, "peso_admin");
    const users = await ctx.db.query("users").withIndex("by_role", (q) => q.eq("role", "job_seeker")).collect();
    const filtered = args.municipality ? users.filter((u) => u.municipality === args.municipality) : users;
    return await Promise.all(
      filtered.map(async (user) => ({
        user,
        profile: await ctx.db.query("seekerProfiles").withIndex("by_user", (q) => q.eq("userId", user._id)).unique(),
      })),
    );
  },
});

const ADMIN_EMAILS = ["admin@peso-bunawan.gov.ph"];

/**
 * Public registration mutation: creates a user plus the matching profile.
 * Duplicate emails are rejected; whitelisted admin emails become peso_admin.
 */
export const registerUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    role: v.union(v.literal("job_seeker"), v.literal("employer")),
    barangay: v.string(),
    // seeker fields
    sex: v.optional(v.string()),
    birthDate: v.optional(v.string()),
    employmentStatus: v.optional(v.string()),
    // employer fields
    companyName: v.optional(v.string()),
    industry: v.optional(v.string()),
    representativeName: v.optional(v.string()),
    position: v.optional(v.string()),
    contactNumber: v.optional(v.string()),
    streetAddress: v.optional(v.string()),
    businessBarangay: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const existing = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique();
    if (existing) throw new ConvexError("That email is already registered. Sign in instead.");

    const role = ADMIN_EMAILS.includes(email) ? "peso_admin" : args.role;
    const municipality = "Bunawan, Agusan del Sur";
    const now = Date.now();

    const userId = await ctx.db.insert("users", {
      name: args.name.trim(),
      email,
      phone: args.phone.trim(),
      role,
      municipality,
      barangay: args.barangay,
      createdAt: now,
    });

    if (role === "job_seeker") {
      await ctx.db.insert("seekerProfiles", {
        userId,
        bio: "",
        address: "",
        birthDate: args.birthDate?.trim() ?? "",
        sex: args.sex?.trim() ?? "",
        employmentStatus: args.employmentStatus?.trim() ?? "",
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        updatedAt: now,
      });
    }

    if (role === "employer") {
      const bBarangay = args.businessBarangay?.trim() || args.barangay;
      await ctx.db.insert("employerProfiles", {
        userId,
        companyName: args.companyName?.trim() || args.name.trim(),
        industry: args.industry?.trim() || "Other",
        representativeName: args.representativeName?.trim() || args.name.trim(),
        position: args.position?.trim() ?? "",
        contactNumber: args.contactNumber?.trim() || args.phone.trim(),
        streetAddress: args.streetAddress?.trim() ?? "",
        address: args.streetAddress?.trim() ?? "",
        barangay: bBarangay,
        municipality,
        description: "",
        verificationStatus: "pending",
        updatedAt: now,
      });
    }

    // welcome notification
    await ctx.db.insert("notifications", {
      userId,
      title: "Welcome to PESO Bunawan",
      body: "Your account is ready. Complete your profile to get matched with local jobs.",
      type: "welcome",
      read: false,
      createdAt: now,
    });

    // notify admins when an employer registers
    if (role === "employer") {
      const admins = await ctx.db.query("users").withIndex("by_role", (q) => q.eq("role", "peso_admin")).collect();
      await Promise.all(
        admins.map((admin) =>
          ctx.db.insert("notifications", {
            userId: admin._id,
            title: "New employer for verification",
            body: `${args.companyName?.trim() || args.name.trim()} registered and needs PESO verification.`,
            type: "employer_pending",
            read: false,
            createdAt: now,
          }),
        ),
      );
    }

    return userId;
  },
});

/**
 * Seeds the first PESO admin. Run once from the Convex dashboard or CLI:
 * npx convex run users:seedAdmin '{"name":"...","email":"..."}'
 */
export const seedAdmin = internalMutation({
  args: { name: v.string(), email: v.string(), phone: v.string(), municipality: v.string(), barangay: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", args.email)).unique();
    if (existing) return existing._id;
    return await ctx.db.insert("users", {
      ...args,
      role: "peso_admin",
      createdAt: Date.now(),
    });
  },
});
