import { getLucideIcon } from "@/lib/utils/iconUtils";
import {
  CategoryBadgeView,
  type CategoryBadgeSize,
  type CategoryBadgeVariant,
} from "./CategoryBadgeView";

interface CategoryBadgeProps {
  name: string;
  icon?: { name?: string | null } | null;
  size?: CategoryBadgeSize;
  variant?: CategoryBadgeVariant;
}

/**
 * A category badge that looks up its icon in the CMS icon map. Server
 * components only: in client components use CategoryBadgeView with
 * <CmsIcon> (see PoliticalIssueItem).
 */
export function CategoryBadge({ icon, ...props }: CategoryBadgeProps) {
  const Icon = icon?.name ? getLucideIcon(icon.name) : null;
  return (
    <CategoryBadgeView {...props} icon={Icon && <Icon className="shrink-0" />} />
  );
}
