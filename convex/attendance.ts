import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listByClass = query({
  args: {
    classId: v.id("classes"),
    date: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const all = await ctx.db
      .query("attendanceRecords")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .collect();

    if (args.date) {
      return all.filter((r) => r.date === args.date);
    }
    return all;
  },
});

export const listByStudent = query({
  args: { studentId: v.id("students") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("attendanceRecords")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .collect();
  },
});

export const getSummary = query({
  args: {
    studentId: v.id("students"),
    classId: v.id("classes"),
  },
  handler: async (ctx, args) => {
    const records = await ctx.db
      .query("attendanceRecords")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .collect();

    const classRecords = records.filter(
      (r) => r.classId === args.classId
    );

    const presentCount = classRecords.filter(
      (r) => r.status === "present"
    ).length;
    const absentCount = classRecords.filter(
      (r) => r.status === "absent"
    ).length;
    const lateCount = classRecords.filter(
      (r) => r.status === "late"
    ).length;
    const total = presentCount + absentCount + lateCount;
    const overallAttendance = total > 0 ? (presentCount / total) * 100 : 0;

    return {
      presentCount,
      absentCount,
      lateCount,
      overallAttendance,
    };
  },
});

export const mark = mutation({
  args: {
    studentId: v.id("students"),
    classId: v.id("classes"),
    date: v.string(),
    status: v.union(
      v.literal("present"),
      v.literal("absent"),
      v.literal("late"),
      v.literal("pending")
    ),
    markedByStudent: v.optional(v.boolean()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("attendanceRecords")
      .withIndex("by_student_class_date", (q) =>
        q
          .eq("studentId", args.studentId)
          .eq("classId", args.classId)
          .eq("date", args.date)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: args.status,
        markedByStudent: args.markedByStudent,
        notes: args.notes,
      });
      return existing._id;
    }

    return await ctx.db.insert("attendanceRecords", {
      studentId: args.studentId,
      classId: args.classId,
      date: args.date,
      status: args.status,
      markedByStudent: args.markedByStudent,
      notes: args.notes,
    });
  },
});
