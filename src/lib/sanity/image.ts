import { SanityImageSource } from "@sanity/image-url/lib/types/types";
import imageUrlBuilder from "@sanity/image-url";

// Built from the public project ID and dataset only, so this module is safe
// to import from client components without pulling in the Sanity client.
const builder = imageUrlBuilder({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
});

export function buildImageUrl(
  image: SanityImageSource,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
    /** Defaults to "crop" when both width and height are set, else "max". */
    fit?: "max" | "scale" | "min" | "crop";
  },
) {
  if (!image || !(image as { asset?: unknown }).asset) return "";
  let url = builder
    .image(image)
    .auto("format")
    .fit(options?.fit || (options?.width && options?.height ? "crop" : "max"));

  if (options?.width) url = url.width(options.width);
  if (options?.height) url = url.height(options.height);
  if (options?.quality) url = url.quality(options.quality);

  return url.url();
}

/**
 * Returns the original Sanity asset URL with a `?dl=` parameter so the
 * browser triggers a file download with a proper filename. No format
 * conversion or resizing is applied — the user gets the original file.
 */
export function buildOriginalImageUrl(
  image: SanityImageSource,
  filename?: string,
) {
  if (!image) return "";
  const url = builder.image(image).url();
  if (!url) return "";
  const dl = filename || url.split("/").pop()?.split("?")[0] || "image";
  return `${url}?dl=${encodeURIComponent(dl)}`;
}
