import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CategoryBadgeSize = "sm" | "default";
export type CategoryBadgeVariant = "muted" | "brand";

const sizeClasses: Record<CategoryBadgeSize, string> = {
  sm: "gap-1 px-2 py-0.5 text-xs [&_svg]:size-3",
  default: "gap-2 px-3 py-1.5 text-xs [&_svg]:size-4",
};

const variantClasses: Record<CategoryBadgeVariant, string> = {
  muted: "text-muted-foreground bg-muted/60",
  brand:
    "bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 transition-colors",
};

/**
 * The look of a category badge, with the icon passed in. Safe to use in
 * client components: it doesn't import the CMS icon map.
 */
export function CategoryBadgeView({
  name,
  icon,
  size = "sm",
  variant = "muted",
}: {
  name: string;
  icon?: ReactNode;
  size?: CategoryBadgeSize;
  variant?: CategoryBadgeVariant;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full capitalize tracking-wider min-w-0 max-w-full",
        sizeClasses[size],
        variantClasses[variant]
      )}
    >
      {icon}
      <span className="truncate">{name}</span>
    </span>
  );
}
