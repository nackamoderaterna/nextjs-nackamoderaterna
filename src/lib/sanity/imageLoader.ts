/**
 * The next/image loader for the whole site (see `images.loaderFile` in
 * next.config.ts). Sanity's CDN resizes and converts images itself, so
 * Vercel's image optimisation isn't used.
 *
 * For cdn.sanity.io URLs it sets the width and quality and keeps every other
 * parameter (rect, fit, auto, fp-x/fp-y). If the URL has a fixed height, the
 * height is scaled with the width so the aspect ratio holds at every srcset
 * width. Any other URL is returned unchanged; give such images `unoptimized`.
 */
export default function sanityImageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (!src.startsWith("https://cdn.sanity.io/")) return src;

  const url = new URL(src);
  const baseWidth = Number(url.searchParams.get("w"));
  const baseHeight = Number(url.searchParams.get("h"));
  if (baseWidth > 0 && baseHeight > 0) {
    url.searchParams.set("h", String(Math.round((baseHeight * width) / baseWidth)));
  }
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 85));
  return url.toString();
}
