import "server-only";

import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins/anonymous";

import { allowGuest, consume } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

const env = process.env;

const google =
  env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        prompt: "select_account" as const,
      }
    : undefined;

/** False until the Google keys are set. See docs/sign-in.md. */
export const isGoogleEnabled = google !== undefined;

/**
 * Lets you use the app on your own computer without Google keys. `next build`
 * always sets NODE_ENV to "production", so a deployed app never includes it.
 */
export const isDemoEnabled = env.NODE_ENV === "development";

const DEMO_USER_EMAIL = "demo@system-design-arena.local";

const demoSignIn = {
  id: "demo-sign-in",
  endpoints: {
    signInDemo: createAuthEndpoint(
      "/sign-in/demo",
      { method: "POST" },
      async (ctx) => {
        const { internalAdapter } = ctx.context;
        const user =
          (await internalAdapter.findUserByEmail(DEMO_USER_EMAIL))?.user ??
          (await internalAdapter.createUser(
            { email: DEMO_USER_EMAIL, name: "Demo user", emailVerified: false },
            { method: "anonymous" },
          ));
        const session = await internalAdapter.createSession(user.id);

        await setSessionCookie(ctx, { session, user });
        return ctx.json({ ok: true });
      },
    ),
  },
} satisfies BetterAuthPlugin;

const demoPlugins: (typeof demoSignIn)[] = isDemoEnabled ? [demoSignIn] : [];

/**
 * Google's tokens are only needed during sign-in, to learn who someone is.
 * Better Auth would store them, and the ID token unencrypted, so drop them.
 */
const noTokens = { accessToken: null, refreshToken: null, idToken: null };

const noDeviceDetails = { ipAddress: null, userAgent: null };

export const auth = betterAuth({
  appName: "System Design Arena",
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  session: { modelName: "authSession" },
  // Hosted apps run as many short-lived copies, so count in the database.
  rateLimit: {
    customStorage: {
      consume: (key, { window, max }) => consume(`auth:${key}`, max, window),
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          if (user.isAnonymous && !(await allowGuest(ctx?.headers))) {
            throw new APIError("TOO_MANY_REQUESTS", {
              message: "Too many guests. Please try again later.",
            });
          }
        },
      },
    },
    session: {
      // We have no use for these, so do not collect them.
      create: { before: async () => ({ data: noDeviceDetails }) },
    },
    account: {
      create: { before: async () => ({ data: noTokens }) },
      update: { before: async () => ({ data: noTokens }) },
    },
  },
  socialProviders: google ? { google } : {},
  advanced: { database: { generateId: false } },
  onAPIError: { errorURL: "/sign-in" },
  telemetry: { enabled: false },
  // nextCookies has to stay last to pass cookies from server actions along.
  plugins: [
    anonymous({
      generateName: () => "Guest",
      // Runs when a guest signs in with Google. The guest is deleted straight
      // after, along with any sessions still attached. If this throws, the
      // guest is kept, so work is never lost.
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        await prisma.practiceSession.updateMany({
          where: { userId: anonymousUser.user.id },
          data: { userId: newUser.user.id },
        });
      },
    }),
    ...demoPlugins,
    nextCookies(),
  ],
});
