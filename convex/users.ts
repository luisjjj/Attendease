import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./betterAuth/auth";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) return null;

    let student = await ctx.db
      .query("students")
      .withIndex("by_email", (q) => q.eq("email", authUser.email))
      .unique();

    if (!student) {
      const studentId = await ctx.db.insert("students", {
        name: authUser.name,
        email: authUser.email,
        studentId: `STU-${Date.now()}`,
        role: "student",
        userId: authUser._id,
      });
      student = await ctx.db.get(studentId);
    }

    return {
      id: authUser._id,
      name: authUser.name,
      email: authUser.email,
      image: authUser.image,
      role: student?.role || "student",
      studentId: student?._id,
    };
  },
});

export const updateUserName = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) throw new Error("Not authenticated");

    const student = await ctx.db
      .query("students")
      .withIndex("by_email", (q) => q.eq("email", authUser.email))
      .unique();

    if (student) {
      await ctx.db.patch(student._id, { name: args.name });
    }

    return true;
  },
});

export const createStudentRecord = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("student"), v.literal("admin")),
    userId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("students")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { role: args.role, name: args.name });
      return existing._id;
    }

    return await ctx.db.insert("students", {
      name: args.name,
      email: args.email,
      studentId: `STU-${Date.now()}`,
      role: args.role,
      userId: args.userId,
    });
  },
});

export const getUserRole = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const student = await ctx.db
      .query("students")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    return student?.role || null;
  },
});
