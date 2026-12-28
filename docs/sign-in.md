# Set up Google sign-in

The app shows **Continue with Google** once both Google keys are in `.env`.
Never commit `.env` or share these keys.

## Before you start

`.env` also needs these two values:

- `BETTER_AUTH_SECRET`: a long random value. Generate one with
  `openssl rand -base64 32`.
- `BETTER_AUTH_URL`: the address of the app, such as `http://localhost:3000`.

## Get your Google keys

1. Open <https://console.cloud.google.com/auth/clients> and create a project if
   you do not have one.
2. If Google asks, fill in the consent screen. Choose **External**, and add your
   own email as a test user.
3. Create a client of type **Web application** with:
   - **Authorized JavaScript origin:** `http://localhost:3000`
   - **Authorized redirect URI:**
     `http://localhost:3000/api/auth/callback/google`
4. Put the two values in `.env` as `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`.

Restart `npm run dev` after changing `.env`.

## Guests

Anyone can choose **Continue as guest** to practice without an account. When a
guest signs in with Google, their sessions move to that account.

## Demo user

`npm run dev` also shows **Continue as demo user**, so you can work on the app
without any keys. Production builds do not include it.

## When you deploy

Use a different secret and a separate Google client for the live site, with its
address in place of `http://localhost:3000`. Publish the consent screen too, or
only your test users can sign in.
