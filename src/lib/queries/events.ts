import { groq } from "next-sanity";
import type { Event } from "~/sanity.types";

/** One event as eventProjection returns it (typegen can't type the built query). */
export type EventListItem = Pick<
  Event,
  "_id" | "title" | "slug" | "startDate" | "endDate" | "image" | "location" | "isPublic"
> & {
  eventType?: {
    _id: string;
    name?: string | null;
    slug?: { current?: string } | null;
    color?: string | null;
  } | null;
  registrationUrl?: string | null;
  plainDescription?: string | null;
};

export type EventsPage = { items: EventListItem[]; total: number };

export const eventTypesQuery = groq`
  *[_type == "eventType"] | order(name asc) { _id, name, slug, color }
`;

const eventProjection = `{
  _id,
  title,
  slug,
  startDate,
  endDate,
  image{ ..., hotspot, crop },
  location,
  eventType->{ _id, name, slug, color },
  isPublic,
  registrationUrl,
  "plainDescription": pt::text(description)
}`;

/**
 * Build a paginated events query with optional type and public filters.
 */
export function buildPaginatedEventsQuery(
  direction: "upcoming" | "past",
  options?: { typeFilter?: boolean; publicOnly?: boolean }
): string {
  const timeCondition =
    direction === "upcoming" ? "startDate >= now()" : "startDate < now()";
  const order =
    direction === "upcoming" ? "startDate asc" : "startDate desc";
  const typeCondition = options?.typeFilter
    ? " && eventType->slug.current == $eventTypeSlug"
    : "";
  const publicCondition = options?.publicOnly ? " && isPublic == true" : "";

  const filter = `_type == "event" && ${timeCondition}${typeCondition}${publicCondition}`;

  return `{
  "items": *[${filter}]
  | order(${order})[$start...$end] ${eventProjection},
  "total": count(*[${filter}])
}`;
}

// Query to get all event slugs for static generation
export const allEventSlugsQuery = groq`*[_type == "event" && defined(slug.current)] {
  "slug": slug.current,
  "lastModified": _updatedAt
}`;

export const singleEventQuery = groq`
  *[_type == "event" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    startDate,
    endDate,
    description,
    image{ ..., hotspot, crop },
    location,
    eventType->{ _id, name, slug, color },
    registrationUrl,
    isPublic
  }
`;
