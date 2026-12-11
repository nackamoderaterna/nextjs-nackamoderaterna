import { NextResponse } from "next/server";
import { sanityFetch } from "@/lib/sanity/fetch";
import { searchQuery, SearchData, buildSearchItems } from "@/lib/queries/search";

export const revalidate = 86400;

export async function GET() {
  const data = await sanityFetch<SearchData>(searchQuery, {}, ["pages", "news", "politicians", "events", "politics"]);

  const items = buildSearchItems(data);

  return NextResponse.json(items, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
