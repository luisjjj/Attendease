import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  classes: defineTable({
    name: v.string(),
    teacherName: v.string(),
    location: v.string(),
    dayOfWeek: v.union(
      v.literal("Mon"),
      v.literal("Tue"),
      v.literal("Wed"),
      v.literal("Thu"),
      v.literal("Fri"),
      v.literal("Sat")
    ),
    time: v.string(),
  }),

  students: defineTable({
    userId: v.optional(v.string()),
    name: v.string(),
    email: v.string(),
    studentId: v.string(),
    role: v.union(v.literal("student"), v.literal("admin")),
  })
    .index("by_userId", ["userId"])
    .index("by_studentId", ["studentId"])
    .index("by_email", ["email"]),

  attendanceRecords: defineTable({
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
  })
    .index("by_student", ["studentId"])
    .index("by_class", ["classId"])
    .index("by_date", ["date"])
    .index("by_student_class_date", ["studentId", "classId", "date"]),

  absenceNotifications: defineTable({
    studentId: v.id("students"),
    classId: v.optional(v.id("classes")),
    date: v.string(),
    reason: v.optional(v.string()),
    acknowledged: v.boolean(),
    absenceType: v.union(
      v.literal("Full Day"),
      v.literal("Partial Day - Late"),
      v.literal("Partial Day - Left Early")
    ),
  }).index("by_student", ["studentId"]),
});
