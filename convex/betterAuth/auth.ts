import { createClient } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import type { GenericCtx } from "@convex-dev/better-auth/utils";
import type { BetterAuthOptions } from "better-auth";
import { betterAuth } from "better-auth";
import { components } from "../_generated/api";
import type { DataModel } from "../_generated/dataModel";
import authConfig from "../auth.config";

const siteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL || process.env.SITE_URL || "http://localhost:3211";

export const authComponent = createClient<DataModel>(components.betterAuth as any);

export const createAuthOptions = (ctx: GenericCtx<DataModel>): BetterAuthOptions => {
  return {
    appName: "AttendEase",
    baseURL: siteUrl,
    secret: process.env.BETTER_AUTH_SECRET || "attendease-dev-secret-change-in-production",
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    plugins: [
      convex({ authConfig }),
    ],
  };
};

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth(createAuthOptions(ctx));
};

export const options = createAuthOptions({} as GenericCtx<DataModel>);
