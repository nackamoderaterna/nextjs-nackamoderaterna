"use server";

import { sanityClient } from "@/lib/sanity/client";
import { protectedNewsContentQuery } from "@/lib/queries/nyheter";
import { grantAccess, hasAccess, passwordMatches } from "@/lib/news-access";

/** A body image of a protected article, served through the media route. */
export type ProtectedImageBlock = {
  _type: "protectedImage";
  _key: string;
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export type ProtectedDocument = {
  title: string;
  filename: string;
  href: string;
};

export type ProtectedContent = {
  /** Portable Text, with image blocks replaced by ProtectedImageBlock. */
  body: unknown[];
  documents: ProtectedDocument[];
};

export type ProtectedContentResult =
  | { locked: true }
  | { locked: false; content: ProtectedContent };

export type UnlockResult =
  | { ok: false }
  | { ok: true; content: ProtectedContent };

type RawContent = {
  _id: string;
  isProtected: boolean;
  accessPassword?: string | null;
  body?: Array<{
    _type: string;
    _key: string;
    alt?: string;
    asset?: {
      _id: string;
      metadata?: { dimensions?: { width?: number; height?: number } };
    };
    [key: string]: unknown;
  }> | null;
  documents?: Array<{
    _key?: string;
    title?: string;
    asset?: { _id: string; originalFilename?: string } | null;
  }> | null;
};

const SLUG_PATTERN = /^[a-z0-9-]{1,96}$/;

// Not cached: the result depends on the visitor's cookie, and a password
// change must apply at once.
async function fetchContent(slug: string): Promise<RawContent | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  return sanityClient.fetch<RawContent | null>(
    protectedNewsContentQuery,
    { slug },
    { cache: "no-store" },
  );
}

const mediaUrl = (slug: string, assetId: string) =>
  `/api/nyheter/${slug}/media/${encodeURIComponent(assetId)}`;

/**
 * The content to send to the browser: no password, and every asset URL
 * points to the media route, which checks the access cookie.
 */
function toClientContent(slug: string, raw: RawContent): ProtectedContent {
  const body = (raw.body ?? []).map((block) => {
    if (block._type !== "image") return block;
    if (!block.asset?._id) return null;
    const image: ProtectedImageBlock = {
      _type: "protectedImage",
      _key: block._key,
      src: mediaUrl(slug, block.asset._id),
      alt: typeof block.alt === "string" ? block.alt : "",
      width: block.asset.metadata?.dimensions?.width,
      height: block.asset.metadata?.dimensions?.height,
    };
    return image;
  });

  const documents = (raw.documents ?? []).flatMap((doc) =>
    doc.asset?._id
      ? [
          {
            title: doc.title || doc.asset.originalFilename || "Dokument",
            filename: doc.asset.originalFilename || "dokument",
            href: mediaUrl(slug, doc.asset._id),
          },
        ]
      : [],
  );

  return { body: body.filter((block) => block !== null), documents };
}

export async function getProtectedContent(
  slug: string,
): Promise<ProtectedContentResult> {
  const raw = await fetchContent(slug);
  if (!raw?.isProtected || !raw.accessPassword) return { locked: true };
  if (!(await hasAccess(raw._id, raw.accessPassword))) return { locked: true };
  return { locked: false, content: toClientContent(slug, raw) };
}

export async function unlockArticle(
  slug: string,
  password: string,
): Promise<UnlockResult> {
  const raw = await fetchContent(slug);
  if (
    raw?.isProtected &&
    raw.accessPassword &&
    typeof password === "string" &&
    password.length <= 200 &&
    passwordMatches(password, raw.accessPassword)
  ) {
    await grantAccess(raw._id, raw.accessPassword);
    return { ok: true, content: toClientContent(slug, raw) };
  }
  // Slow down guessing.
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { ok: false };
}
