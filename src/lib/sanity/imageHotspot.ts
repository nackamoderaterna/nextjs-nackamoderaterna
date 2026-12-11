type WithHotspot = { hotspot?: { x?: number; y?: number } | null };

/** CSS object-position for an image's hotspot ("center center" without one). */
export function getObjectPositionFromHotspot(image: unknown): string {
  const hotspot =
    image && typeof image === "object" && "hotspot" in image
      ? (image as WithHotspot).hotspot
      : undefined;
  // Check if we have valid hotspot data
  if (typeof hotspot?.x !== "number" || typeof hotspot?.y !== "number") {
    return "center center";
  }

  const { x, y } = hotspot;

  // Clamp values to 0-1 range (safety check)
  const clampedX = Math.max(0, Math.min(1, x));
  const clampedY = Math.max(0, Math.min(1, y));

  // Convert to percentages
  const xPercent = Math.round(clampedX * 100);
  const yPercent = Math.round(clampedY * 100);

  return `${xPercent}% ${yPercent}%`;
}
