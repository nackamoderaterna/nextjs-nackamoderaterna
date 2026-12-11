/** Canonical site URL without a trailing slash. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nackamoderaterna.se"
).replace(/\/+$/, "");

export const siteName = "Nackamoderaterna";

/** JSON-LD @id of the party, defined on the home page. */
export const organizationId = `${siteUrl}/#organization`;
/** JSON-LD @id of the website, defined on the home page. */
export const websiteId = `${siteUrl}/#website`;
