import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  handler: async (ctx) => {
    return await ctx.db.query("classes").collect();
  },
});

export const get = query({
  args: { id: v.id("classes") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("classes", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("classes"),
    name: v.optional(v.string()),
    teacherName: v.optional(v.string()),
    location: v.optional(v.string()),
    dayOfWeek: v.optional(
      v.union(
        v.literal("Mon"),
        v.literal("Tue"),
        v.literal("Wed"),
        v.literal("Thu"),
        v.literal("Fri"),
        v.literal("Sat")
      )
    ),
    time: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const nonUndefined = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v !== undefined)
    );
    await ctx.db.patch(id, nonUndefined);
  },
});

export const remove = mutation({
  args: { id: v.id("classes") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
