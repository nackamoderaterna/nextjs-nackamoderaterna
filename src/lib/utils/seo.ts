import { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { buildImageUrl } from "@/lib/sanity/image";
import { groq } from "next-sanity";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

interface GenerateMetadataParams {
  title: string;
  description?: string;
  image?: string | null;
  url?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: string[];
}

export interface GlobalSeoDefaults {
  description?: string;
  image?: string;
}

/** Fetches globalSettings seo.image (with logo fallback) and seo.description. */
export async function getGlobalSeoDefaults(): Promise<GlobalSeoDefaults> {
  const settings = await sanityFetch<{
    logo?: SanityImageSource | null;
    seo?: { description?: string; image?: SanityImageSource | null };
  } | null>(
    groq`*[_type == "globalSettings"][0] { logo, seo{ description, image } }`,
    {},
    ["layout"],
  );

  if (!settings) return {};

  const description = settings.seo?.description || undefined;

  // Always crop to 1200×630, the size social platforms expect.
  const source = settings.seo?.image ?? settings.logo;
  const image = source
    ? buildImageUrl(source, { width: 1200, height: 630 }) || undefined
    : undefined;

  return { description, image };
}

/** Fetches globalSettings logo/seo image and returns OG image URL, or undefined if none. */
export async function getDefaultOgImage(): Promise<string | undefined> {
  const defaults = await getGlobalSeoDefaults();
  return defaults.image;
}

export function generateMetadata({
  title,
  description,
  image,
  url,
  type = "website",
  publishedTime,
  modifiedTime,
  keywords,
}: GenerateMetadataParams): Metadata {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nackamoderaterna.se";
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;
  const imageUrl = image
    ? (image.startsWith("http") ? image : `${siteUrl}${image}`)
    : undefined;

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: "Nackamoderaterna",
      images: imageUrl ? [{ url: imageUrl }] : undefined,
      type,
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
    alternates: {
      canonical: fullUrl,
    },
  };
}
