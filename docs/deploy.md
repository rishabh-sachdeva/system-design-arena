# Put the app online with Vercel and Neon

Vercel runs the app and Neon stores the data. Once this is set up, every push to
`main` updates the live site, and each release updates the database first.

Never commit any of the secrets below or share them in a chat.

## 1. Create the project

1. In Vercel, choose **Add New**, then **Project**, and import
   `system-design-arena` from GitHub. Keep the suggested settings.
2. Add these environment variables for **Production** only:

   | Name                 | Value                                              |
   | -------------------- | -------------------------------------------------- |
   | `BETTER_AUTH_SECRET` | A new random value from `openssl rand -base64 32`  |
   | `CRON_SECRET`        | Another random value, made the same way            |
   | `CONTACT_EMAIL`      | An address you are happy to publish. Optional      |

3. Select **Deploy**. This first try fails because there is no database yet.

## 2. Add the database

1. In the project, open **Storage** and create a **Neon** database. Pick the
   region closest to where Vercel runs the app. New Vercel projects normally run
   in Washington, D.C. (`iad1`), so choose AWS US East (N. Virginia).
2. Connect it to the project for **Production** only, so test versions of the
   app can never change real data.
3. Under **Settings**, **Environment Variables**, check that `DATABASE_URL` and
   `DATABASE_URL_UNPOOLED` are there. The app uses the first, and database
   updates use the second.

## 3. Set the address and Google keys

1. Find the live address on the project page, such as
   `https://your-project.vercel.app`. Add it as `BETTER_AUTH_URL` for
   **Production**, without a slash at the end.
2. In [Google Cloud](https://console.cloud.google.com/auth/clients), create a
   second **Web application** client for the live site:
   - **Authorized JavaScript origin:** the live address
   - **Authorized redirect URI:** the live address followed by
     `/api/auth/callback/google`
3. Add its values as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for
   **Production**.

## 4. Release and check

1. In **Deployments**, open the menu on the latest one and select **Redeploy**.
2. Open `/api/health` on the live address. It should say the database is
   connected.
3. Sign in, start a session, draw something, and reload the page.
4. When you are ready for everyone, open **Audience** in Google Cloud and select
   **Publish app**. Until then, only your test users can sign in with Google.
   Guests can use the app either way.

## What runs on its own

- **Checks:** GitHub runs lint, tests, a build, and a trial database setup on
  every pull request and every push to `main`.
- **Clean-up:** once a day, Vercel deletes guest work that nobody can reach any
  more, and sessions left unfinished for 30 days (`src/lib/retention.ts`). It needs `CRON_SECRET`.
- **Limits:** one network can start 10 guests an hour, with 1,000 a day overall.
  Guests can start 10 sessions a day and accounts 50. Change these in
  `src/lib/limits.ts`.

Test versions that Vercel makes for pull requests have no database, so their
problem pages show an error. That is expected.
