export const MAX_AUTHOR_NAME = 40;

/** Drops control and text-direction characters, which can disguise a name. */
export function cleanAuthorName(value: unknown) {
  return typeof value === "string"
    ? Array.from(
        value
          .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
          .replace(/\s+/g, " ")
          .trim(),
      )
        .slice(0, MAX_AUTHOR_NAME)
        .join("")
        .trim()
    : "";
}
