/**
 * Where to go after sign-in. Only paths inside this app are allowed, so a
 * crafted link cannot send someone to another site.
 */
export function safePath(value: unknown, fallback = "/problems") {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return fallback;
  }

  const base = "http://app.invalid";

  try {
    const url = new URL(value, base);

    return url.origin === base
      ? `${url.pathname}${url.search}${url.hash}`.replace(/^\/{2,}/, "/")
      : fallback;
  } catch {
    return fallback;
  }
}
