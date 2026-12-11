import { sanityClient } from "@/lib/sanity/client";
import { protectedNewsContentQuery } from "@/lib/queries/nyheter";
import { hasAccess } from "@/lib/news-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Asset = {
  _id: string;
  url: string;
  mimeType?: string;
  originalFilename?: string;
};

type Content = {
  _id: string;
  isProtected: boolean;
  protected: {
    password?: string | null;
    body?: Array<{ _type: string; asset?: Asset | null }> | null;
    documents?: Array<{ asset?: Asset | null }> | null;
  } | null;
};

/** Image parameters passed on to Sanity's CDN. */
const IMAGE_PARAMS = ["w", "h", "fit", "auto", "q"] as const;
const MAX_IMAGE_WIDTH = 2000;

const SLUG_PATTERN = /^[a-z0-9-]{1,96}$/;

const notFound = () => new Response("Hittades inte", { status: 404 });

/**
 * Serves an image or attachment of a password-protected news article to
 * visitors with a valid access cookie. The asset is streamed from Sanity, so
 * its URL never reaches the browser.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string; assetId: string }> },
) {
  const { slug, assetId } = await params;
  if (!SLUG_PATTERN.test(slug)) return notFound();

  const content = await sanityClient.fetch<Content | null>(
    protectedNewsContentQuery,
    { slug },
    { cache: "no-store" },
  );
  const part = content?.isProtected ? content.protected : null;
  if (!content || !part?.password) return notFound();

  if (!(await hasAccess(content._id, part.password))) {
    return new Response("Lösenord krävs", {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  // Only assets of the protected part: public ones use Sanity's CDN directly.
  const images = (part.body ?? [])
    .filter((block) => block._type === "image")
    .map((block) => block.asset);
  const files = (part.documents ?? []).map((doc) => doc.asset);
  const image = images.find((asset) => asset?._id === assetId);
  const asset = image ?? files.find((file) => file?._id === assetId);
  if (!asset?.url) return notFound();

  const upstreamUrl = new URL(asset.url);
  if (image) {
    const requested = new URL(request.url).searchParams;
    for (const key of IMAGE_PARAMS) {
      const value = requested.get(key);
      if (!value) continue;
      if (key === "w" || key === "h" || key === "q") {
        const number = Number.parseInt(value, 10);
        if (!Number.isFinite(number) || number <= 0) continue;
        const limited = key === "w" ? Math.min(number, MAX_IMAGE_WIDTH) : number;
        upstreamUrl.searchParams.set(key, String(limited));
      } else {
        upstreamUrl.searchParams.set(key, value);
      }
    }
  }

  const upstream = await fetch(upstreamUrl, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return new Response("Filen kunde inte hämtas", { status: 502 });
  }

  const filename = asset.originalFilename || assetId;
  const headers = new Headers({
    "Content-Type":
      upstream.headers.get("content-type") ||
      asset.mimeType ||
      "application/octet-stream",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(filename)}`,
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);

  // Stream the body instead of buffering it, so large files aren't held in
  // memory or cut off by the response size limit.
  return new Response(upstream.body, { status: 200, headers });
}
