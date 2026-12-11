import type { ReactNode } from "react";
import { getLucideIcon } from "@/lib/utils/iconUtils";

/**
 * Server-side: renders the named CMS icons, for <CmsIconsProvider>. Pass only
 * the names a page uses, so only those SVGs are sent to the browser.
 */
export function renderCmsIcons(
  names: Iterable<string | null | undefined>,
): Record<string, ReactNode> {
  const icons: Record<string, ReactNode> = {};
  for (const name of names) {
    if (!name || name in icons) continue;
    const Icon = getLucideIcon(name);
    if (Icon) icons[name] = <Icon className="size-full" />;
  }
  return icons;
}
