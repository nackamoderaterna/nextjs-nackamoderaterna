import { groq } from "next-sanity";
import { byEffectiveDateDesc, effectiveDate, politicalAreaRef, newsCardFields } from "./fragments";

export const newsQuery = groq`
*[
  _type == "news" &&
  slug.current == $slug
][0]{
  ...,
  "mainImage": mainImage{
    ...,
    "dimensions": asset->metadata.dimensions
  },
  ${effectiveDate},

  "documents": documents[]{
    title,
    "url": file.asset->url,
    "originalFilename": file.asset->originalFilename
  },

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
  ] | ${byEffectiveDateDesc} { ${newsCardFields} },

  "relatedByPoliticalArea": *[
    _type == "news"
    && defined(^.politicalAreas[0]._ref)
    && references(^.politicalAreas[0]._ref)
    && slug.current != ^.slug.current
  ] | ${byEffectiveDateDesc}[0...4] { ${newsCardFields} }
}
`;

export const newsListQuery = groq`*[_type == "news"] | ${byEffectiveDateDesc} { ${newsCardFields} }`;

// Query to get all news slugs for static generation
export const allNewsSlugsQuery = groq`*[_type == "news" && defined(slug.current)] {
  "slug": slug.current,
  "lastModified": _updatedAt
}`;

export const newsListPaginatedQuery = groq`{
  "items": *[
    _type == "news"
    && ($areaSlug == null || $areaSlug == "" || $areaSlug in politicalAreas[]->slug.current)
    && ($variant == null || variant == $variant)
  ] | ${byEffectiveDateDesc}[$start...$end] { ${newsCardFields} },
  "total": count(*[
    _type == "news"
    && ($areaSlug == null || $areaSlug == "" || $areaSlug in politicalAreas[]->slug.current)
    && ($variant == null || variant == $variant)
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
