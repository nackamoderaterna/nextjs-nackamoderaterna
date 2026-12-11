/**
 * Shared GROQ projection fragments. Interpolate them into queries, e.g.
 * groq`*[_type == "news"]{ ${newsCardFields} }`, so a field added here
 * reaches every list that shows the same kind of item.
 */

/** The date a news item is shown and sorted by. */
export const effectiveDate = `"effectiveDate": coalesce(dateOverride, _createdAt)`;

/** Order clause matching `effectiveDate`, newest first. */
export const byEffectiveDateDesc = `order(coalesce(dateOverride, _createdAt) desc)`;

/** A dereferenced political area as shown on badges and filters. */
export const politicalAreaRef = `_id, name, slug, icon{ name }`;

/** Everything a news card or news list row needs. */
export const newsCardFields = `
  _id,
  title,
  slug,
  excerpt,
  variant,
  mainImage{ ..., hotspot, crop },
  dateOverride,
  _createdAt,
  ${effectiveDate},
  "politicalAreas": politicalAreas[]->{ ${politicalAreaRef} },
  "series": articleSeries->{ _id, title, slug }
`;

/**
 * Filter for news that may be listed. Password-protected articles are only
 * reached through a shared link: they're left out of every list, related
 * article, search result and the sitemap.
 */
export const isListed = `isProtected != true`;
