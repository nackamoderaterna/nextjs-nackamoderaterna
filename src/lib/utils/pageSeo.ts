import { Metadata } from "next";
import { generateMetadata as generateBaseMetadata, getGlobalSeoDefaults } from "./seo";
import { buildImageUrl } from "@/lib/sanity/image";
import type { PageData } from "@/lib/types/pages";
import type { PageBlock } from "@/lib/types/types";
import type { BlockText } from "~/sanity.types";
import { portableTextToPlainText } from "./portableText";
import { siteName } from "@/lib/site";

/**
 * Extracts a plain text description from page blocks for SEO fallback.
 * Looks for text content in the first text block.
 */
function extractDescriptionFromBlocks(
  blocks: PageBlock[] | null | undefined,
): string | undefined {
  if (!Array.isArray(blocks)) return undefined;

  const textBlock = blocks.find(
    (block): block is BlockText => block._type === "block.text" && !!block.content,
  );
  if (textBlock?.content) {
    return portableTextToPlainText(textBlock.content, 160);
  }
  return undefined;
}

/**
 * Generates metadata for a page with SEO fallbacks.
 * Uses SEO data from Sanity if available, otherwise falls back to page title
 * and extracted description from blocks.
 */
export async function generatePageMetadata(
  page: PageData | null,
  defaultTitle?: string
): Promise<Metadata> {
  if (!page) {
    return generateBaseMetadata({
      title: defaultTitle || "Sidan hittades inte",
      description: "Den begärda sidan kunde inte hittas",
    });
  }

  const slug = page.slug?.current || "";
  // The "hem" page is served at the root.
  const url = slug && slug !== "hem" ? `/${slug}` : "/";
  const pageTitle = page.title || "Sida";

  // Use the SEO title if set, otherwise the page title. The home page
  // falls back to the site name alone.
  const seoTitle = page.seo?.title || (slug === "hem" ? siteName : pageTitle);

  // Use SEO description if set, otherwise page header description, otherwise extract from blocks
  const seoDescription =
    page.seo?.description ||
    page.pageHeader?.description ||
    extractDescriptionFromBlocks(page.blocks) ||
    `Läs mer om ${pageTitle} på Nackamoderaterna`;

  // The page's SEO image, otherwise the site's default share image
  let imageUrl: string | undefined;
  if (page.seo?.image) {
    if (page.seo.image.url) {
      imageUrl = page.seo.image.url;
    } else if (page.seo.image.asset) {
      imageUrl = buildImageUrl(page.seo.image.asset, {
        width: 1200,
        height: 630,
      });
    }
  }

  imageUrl ??= (await getGlobalSeoDefaults()).image;

  return generateBaseMetadata({
    title: seoTitle,
    description: seoDescription,
    image: imageUrl,
    url,
    type: "website",
  });
}
