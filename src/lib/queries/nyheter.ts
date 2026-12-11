import { groq } from "next-sanity";
import { byEffectiveDateDesc, effectiveDate, politicalAreaRef, newsCardFields, isListed } from "./fragments";

export const newsQuery = groq`
*[
  _type == "news" &&
  slug.current == $slug
][0]{
  ...,
  // Never send the password, and leave out the body and attachments of a
  // protected article: they come from protectedNewsContentQuery after the
  // password is checked.
  "isProtected": coalesce(isProtected, false),
  "accessPassword": null,
  "body": select(isProtected == true => null, body),
  "documentCount": count(documents),
  "mainImage": mainImage{
    ...,
    "dimensions": asset->metadata.dimensions
  },
  ${effectiveDate},

  "documents": select(isProtected == true => null, documents[]{
    title,
    "url": file.asset->url,
    "originalFilename": file.asset->originalFilename
  }),

  "referencedPoliticians": referencedPolitician[]->{
    _id,
    name,
    slug,
    image{ ..., hotspot, crop }
  },

  "politicalAreas": politicalAreas[]->{ ${politicalAreaRef} },

  "geographicalAreas": geographicalAreas[]->{
    _id,
    name,
    slug,
    image{ ..., hotspot, crop }
  },

  "politicalIssues": politicalIssues[]->{
    _id,
    question,
    slug
  },

  "series": articleSeries->{
    _id,
    title,
    slug,
    description
  },
  "seriesNews": *[
    _type == "news"
    && defined(^.articleSeries._ref)
    && references(^.articleSeries._ref)
    && (${isListed} || _id == ^._id)
  ] | ${byEffectiveDateDesc} { ${newsCardFields} },

  "relatedByPoliticalArea": *[
    _type == "news"
    && defined(^.politicalAreas[0]._ref)
    && references(^.politicalAreas[0]._ref)
    && slug.current != ^.slug.current
    && ${isListed}
  ] | ${byEffectiveDateDesc}[0...4] { ${newsCardFields} }
}
`;

/**
 * The full content of a news article, password included. Only the unlock
 * server action and the protected media route may use this; never send its
 * result to the browser before checking the password.
 */
export const protectedNewsContentQuery = groq`
*[_type == "news" && slug.current == $slug][0]{
  _id,
  "isProtected": coalesce(isProtected, false),
  accessPassword,
  body[]{
    ...,
    _type == "image" => {
      ...,
      asset->{ _id, url, metadata{ dimensions } }
    }
  },
  documents[]{
    _key,
    title,
    "asset": file.asset->{ _id, url, mimeType, originalFilename }
  }
}
`;

// Query to get all news slugs for static generation
/**
 * Three unprotected articles to suggest under a protected article's password
 * form: ones sharing a political area first, then the latest.
 */
export const readMoreNewsQuery = groq`
*[
  _type == "news"
  && slug.current != $slug
  && ${isListed}
] | order(select(count(politicalAreas[_ref in $areaIds]) > 0 => 1, 0) desc, coalesce(dateOverride, _createdAt) desc)[0...3] {
  ${newsCardFields}
}
`;

export const allNewsSlugsQuery = groq`*[_type == "news" && defined(slug.current)] {
  "slug": slug.current,
  "isProtected": coalesce(isProtected, false),
  "lastModified": _updatedAt
}`;

export const newsListPaginatedQuery = groq`{
  "items": *[
    _type == "news"
    && ($areaSlug == null || $areaSlug == "" || $areaSlug in politicalAreas[]->slug.current)
    && ($variant == null || variant == $variant)
    && ${isListed}
  ] | ${byEffectiveDateDesc}[$start...$end] { ${newsCardFields} },
  "total": count(*[
    _type == "news"
    && ($areaSlug == null || $areaSlug == "" || $areaSlug in politicalAreas[]->slug.current)
    && ($variant == null || variant == $variant)
    && ${isListed}
  ])
}`;

export const allPoliticalAreasQuery = groq`
  *[_type == "politicalArea"] | order(name asc) {
    _id,
    name,
    slug,
    title,
    icon{ name }
  }
`;
