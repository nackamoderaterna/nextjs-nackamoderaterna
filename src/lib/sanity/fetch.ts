import type { QueryParams } from "next-sanity";
import { sanityClient } from "./client";

/**
 * Cache tags revalidated by the Sanity webhook. Keep in sync with
 * `tagsForPayload` in src/app/api/revalidate/route.ts.
 */
export type CacheTag =
  | "pages"
  | "news"
  | "politicians"
  | "events"
  | "politics"
  | "listing-pages"
  | "layout";

/** Default time-based revalidation: once a day. The webhook covers the rest. */
export const DEFAULT_REVALIDATE = 86400;

/**
 * The one place the site reads from Sanity. Every fetch is cached by Next and
 * tagged, so `/api/revalidate` can refresh it when content changes.
 */
export function sanityFetch<T>(
  query: string,
  params: QueryParams = {},
  tags: CacheTag[] = [],
  revalidate: number = DEFAULT_REVALIDATE,
): Promise<T> {
  return sanityClient.fetch<T>(query, params, {
    next: { revalidate, tags },
  });
}
