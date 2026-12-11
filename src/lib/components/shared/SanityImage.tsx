import { buildImageUrl } from "@/lib/sanity/image";
import { getObjectPositionFromHotspot } from "@/lib/sanity/imageHotspot";
import Image from "next/image";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

type SanityImageProps = {
  image: SanityImageSource;
  alt?: string;
  width?: number;
  height?: number;
  /** When fill=true, pass source dimensions to avoid loading full-size images. Improves LCP. */
  sourceWidth?: number;
  sourceHeight?: number;
  sizes?: string;
  className?: string;
  /** Preload the image. Use only on the one LCP image of a page. */
  preload?: boolean;
  fill?: boolean;
  loading?: "lazy" | "eager";
};

/**
 * A Sanity image through next/image. The base URL (crop, hotspot, aspect
 * ratio, format) is built here; the site-wide loader in
 * src/lib/sanity/imageLoader.ts sets the width for each srcset entry.
 */
export function SanityImage({
  image,
  alt = "",
  width = 700,
  height,
  sourceWidth,
  sourceHeight,
  sizes = "(max-width: 768px) 100vw, 1200px",
  className = "",
  preload = false,
  fill = false,
  loading,
}: SanityImageProps) {
  if (!image) {
    return null;
  }

  const imageUrl = fill
    ? // The container crops a fill image (object-cover), so keep the whole
      // image and only cap its size.
      buildImageUrl(image, {
        width: sourceWidth ?? 1200,
        height: sourceHeight,
        fit: "max",
      })
    : buildImageUrl(image, { width, height });

  if (!imageUrl) {
    return null;
  }

  const objectPosition = getObjectPositionFromHotspot(image);
  const imageAlt =
    alt ||
    (typeof image === "object" && "alt" in image && typeof image.alt === "string"
      ? image.alt
      : "");
  // Use className if it sets object-fit, otherwise default to object-cover
  const objectFitClass = className.includes("object-")
    ? className
    : `object-cover ${className}`;

  return fill ? (
    <Image
      src={imageUrl}
      alt={imageAlt}
      fill
      sizes={sizes}
      preload={preload}
      loading={loading}
      className={objectFitClass}
      style={{ objectPosition }}
    />
  ) : (
    <Image
      src={imageUrl}
      alt={imageAlt}
      height={height || 500}
      width={width || 700}
      sizes={sizes}
      preload={preload}
      loading={loading}
      className={objectFitClass}
      style={{ objectPosition }}
    />
  );
}
