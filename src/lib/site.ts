/** Canonical site URL without a trailing slash. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nackamoderaterna.se"
).replace(/\/+$/, "");

export const siteName = "Nackamoderaterna";
