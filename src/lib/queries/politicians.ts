import { groq } from "next-sanity";
import { byEffectiveDateDesc, effectiveDate, politicalAreaRef } from "./fragments";

// Query to get all politician slugs for static generation
export const allPoliticianSlugsQuery = groq`*[_type == "politician" && defined(slug.current)] {
  "slug": slug.current,
  "lastModified": _updatedAt
}`;

export const politicianBySlugQuery = groq`*[_type == "politician" && slug.current == $slug][0] {
  _id,
  name,
  slug,
  image{ ..., hotspot, crop },
  email,
  phone,
  bio,
  kommunalrad,
  partyBoard,
  kommunfullmaktige,
  "namndPositions": namndPositions[] {
    title,
    isLeader,
    "namnd": namndRef-> {
      _id,
      title,
      slug
    }
  },
  "livingArea": livingArea-> {
    _id,
    name,
    slug,
  },
  "politicalAreas": politicalAreas[] {
    showOnPoliticalAreaPage,
    "politicalArea": politicalArea-> { ${politicalAreaRef} }
  },
  socialLinks,
  pressbilder,
  "referencedInNews": *[_type == "news" && references(^._id)]
    | ${byEffectiveDateDesc}[0...10] {
    _id,
    title,
    slug,
    _createdAt,
    dateOverride,
    excerpt,
    ${effectiveDate},
    "isProtected": coalesce(isProtected, false),
  }
}`;
