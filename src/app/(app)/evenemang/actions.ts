"use server";

import { buildPaginatedEventsQuery } from "@/lib/queries/events";
import { sanityFetch } from "@/lib/sanity/fetch";
import type { Event } from "~/sanity.types";

const PAGE_SIZE = 10;
const MAX_START = 5000;
const SLUG_PATTERN = /^[a-z0-9-]{1,96}$/;

export type EventsPage = { items: Event[]; total: number };

/**
 * Loads the next page of events for the "Visa fler" button on /evenemang.
 * Server actions are public endpoints, so every argument is checked before
 * it reaches the query.
 */
export async function getEventsPage(input: {
  direction: "upcoming" | "past";
  start: number;
  typeSlug?: string;
  publicOnly?: boolean;
}): Promise<EventsPage> {
  const { direction, start, typeSlug, publicOnly } = input;

  if (direction !== "upcoming" && direction !== "past") {
    throw new Error("Invalid direction");
  }
  if (!Number.isInteger(start) || start < 0 || start > MAX_START) {
    throw new Error("Invalid start");
  }
  if (typeSlug !== undefined && !SLUG_PATTERN.test(typeSlug)) {
    throw new Error("Invalid event type");
  }

  const query = buildPaginatedEventsQuery(direction, {
    typeFilter: !!typeSlug,
    publicOnly: publicOnly === true,
  });
  const params: Record<string, string | number> = {
    start,
    end: start + PAGE_SIZE,
  };
  if (typeSlug) params.eventTypeSlug = typeSlug;

  const data = await sanityFetch<EventsPage | null>(query, params, ["events"]);
  return { items: data?.items ?? [], total: data?.total ?? 0 };
}
