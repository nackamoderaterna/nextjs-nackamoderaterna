"use client";

import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * CMS icons pre-rendered on the server, keyed by the name stored in Sanity.
 * Client components show them through <CmsIcon>, so the full icon map in
 * src/lib/icons/cmsIcons.ts never reaches the browser bundle.
 */
const CmsIconsContext = createContext<Record<string, ReactNode>>({});

export function CmsIconsProvider({
  icons,
  children,
}: {
  icons: Record<string, ReactNode>;
  children: ReactNode;
}) {
  const parent = useContext(CmsIconsContext);
  return (
    <CmsIconsContext.Provider value={{ ...parent, ...icons }}>
      {children}
    </CmsIconsContext.Provider>
  );
}

/** Renders a CMS icon by name, sized by `className` (e.g. "size-4"). */
export function CmsIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const icons = useContext(CmsIconsContext);
  const node = name ? icons[name] : undefined;
  if (!node) return null;
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      {node}
    </span>
  );
}

/** True when an icon with this name was provided. */
export function useHasCmsIcon(name?: string | null): boolean {
  const icons = useContext(CmsIconsContext);
  return !!name && !!icons[name];
}
