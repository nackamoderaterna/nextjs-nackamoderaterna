import type { LucideIcon } from "lucide-react";
import { cmsIcons } from "@/lib/icons/cmsIcons";

/**
 * Get a Lucide icon component by its PascalCase name (as stored in Sanity).
 *
 * Only icons in the curated list in src/lib/icons/cmsIcons.ts are returned.
 */
export function getLucideIcon(iconName?: string | null): LucideIcon | null {
  if (!iconName) return null;

  const cleaned = String(iconName)
    .trim()
    .replace(/[\u200B-\u200D\uFEFF\u00AD\u200C\u200D\u2060-\u206F]/g, "")
    .trim();
  if (!cleaned) return null;

  // Direct match
  const icon = cmsIcons[cleaned] ?? cmsIcons[cleaned.replace(/Icon$/, "")];
  if (icon) return icon;

  // Case-insensitive fallback
  const lower = cleaned.toLowerCase();
  for (const [key, value] of Object.entries(cmsIcons)) {
    if (key.toLowerCase() === lower) return value;
  }

  return null;
}
