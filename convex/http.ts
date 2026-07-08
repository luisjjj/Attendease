import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./betterAuth/auth";

const http = httpRouter();

authComponent.registerRoutesLazy(http, createAuth, {
  basePath: "/api/auth",
  cors: {
    allowedOrigins: [
      process.env.SITE_URL || "http://localhost:3000",
      process.env.NEXT_PUBLIC_CONVEX_URL || "http://localhost:3210",
    ],
  },
});

export default http;
