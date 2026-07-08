import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByStudent = query({
  args: { studentId: v.id("students") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("absenceNotifications")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .collect();
  },
});

export const listAll = query({
  handler: async (ctx) => {
    return await ctx.db.query("absenceNotifications").collect();
  },
});

export const create = mutation({
  args: {
    studentId: v.id("students"),
    classId: v.optional(v.id("classes")),
    date: v.string(),
    reason: v.optional(v.string()),
    absenceType: v.optional(
      v.union(
        v.literal("Full Day"),
        v.literal("Partial Day - Late"),
        v.literal("Partial Day - Left Early")
      )
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("absenceNotifications", {
      ...args,
      classId: args.classId ?? (undefined as any),
      absenceType: args.absenceType ?? "Full Day",
      acknowledged: false,
    });
  },
});

export const acknowledge = mutation({
  args: { id: v.id("absenceNotifications") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { acknowledged: true });
  },
});
