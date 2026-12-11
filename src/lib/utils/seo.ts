import { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { buildImageUrl } from "@/lib/sanity/image";
import { groq } from "next-sanity";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { siteName, siteUrl } from "@/lib/site";
import { listingPageByKeyQuery } from "@/lib/queries/pages";
import type { ListingPage } from "@/lib/types/pages";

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

const SITE_SUFFIX = new RegExp(`\\s*[|–-]\\s*${siteName}\\s*$`, "i");

/**
 * Strips a trailing " | Nackamoderaterna" (or "– Nackamoderaterna"), which
 * editors sometimes type into SEO titles. The root layout's title template
 * adds the suffix.
 */
export function withoutSiteSuffix(title: string): string {
  return title.replace(SITE_SUFFIX, "").trim();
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
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;
  const imageUrl = image
    ? (image.startsWith("http") ? image : `${siteUrl}${image}`)
    : undefined;

  const pageTitle = withoutSiteSuffix(title);
  const isSiteTitle = !pageTitle || pageTitle === siteName;
  // Social cards don't use the title template, so give them the full title.
  const fullTitle = isSiteTitle ? siteName : `${pageTitle} | ${siteName}`;

  return {
    title: isSiteTitle ? { absolute: siteName } : pageTitle,
    description,
    ...(keywords?.length ? { keywords } : {}),
    openGraph: {
      title: fullTitle,
      description,
      url: fullUrl,
      siteName,
      images: imageUrl
        ? [{ url: imageUrl, width: 1200, height: 630, alt: fullTitle }]
        : undefined,
      type,
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
    alternates: {
      canonical: fullUrl,
    },
  };
}

/**
 * Metadata for a listing page (nyheter, politik, evenemang, …): the
 * listingPage document's SEO fields, then its title, then the given
 * fallbacks; the image falls back to the global SEO image.
 */
export async function listingMetadata(
  key: string,
  fallback: { title: string; description: string; url: string },
  options: { revalidate?: number } = {},
): Promise<Metadata> {
  const [listing, defaults] = await Promise.all([
    sanityFetch<ListingPage>(
      listingPageByKeyQuery,
      { key },
      ["listing-pages"],
      options.revalidate,
    ),
    getGlobalSeoDefaults(),
  ]);

  return generateMetadata({
    title: listing?.seo?.title || listing?.title || fallback.title,
    description: listing?.seo?.description || fallback.description,
    image: listing?.seo?.image?.url ?? defaults.image,
    url: fallback.url,
  });
}
