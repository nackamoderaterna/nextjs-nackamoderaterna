"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { Column, FilterFn, Row } from "@tanstack/react-table";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Link2,
  Minus,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/lib/components/ui/badge";
import { Button } from "@/lib/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/lib/components/ui/dropdown-menu";
import { CmsIcon } from "@/lib/icons/CmsIcon";
import { cn } from "@/lib/utils";

/** A header that toggles sorting, with an arrow for the current order. */
export function SortableHeader<T>({
  column,
  icon: Icon,
  children,
}: {
  column: Column<T>;
  icon: LucideIcon;
  children: ReactNode;
}) {
  const sorted = column.getIsSorted();
  const handler = column.getToggleSortingHandler();
  const label = (
    <>
      <Icon className="size-3.5 text-muted-foreground shrink-0" aria-hidden />
      {children}
    </>
  );
  if (!column.getCanSort() || !handler) return <span>{label}</span>;
  const Arrow = sorted === "asc" ? ChevronUp : ChevronDown;
  return (
    <button
      type="button"
      onClick={handler}
      className="inline-flex items-center gap-1.5 text-left hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-sm"
    >
      {label}
      <Arrow
        className={cn("size-3.5 text-muted-foreground shrink-0", !sorted && "opacity-50")}
        aria-hidden
      />
    </button>
  );
}

/** A plain header with an icon. */
export function IconHeader({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-3.5 text-muted-foreground" aria-hidden />
      {children}
    </span>
  );
}

export function BooleanCell({ value }: { value: boolean }) {
  return value ? (
    <span className="inline-flex items-center gap-1 text-foreground">
      <Check className="size-4 text-green-600" aria-hidden />
      Ja
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-muted-foreground">
      <Minus className="size-4" aria-hidden />
      Nej
    </span>
  );
}

/** Sorts a string column alphabetically in Swedish. */
export function compareSv<T>(a: Row<T>, b: Row<T>, columnId: string): number {
  return String(a.getValue(columnId) ?? "").localeCompare(String(b.getValue(columnId) ?? ""), "sv");
}

/** Filter for ToggleFilters: "ja" keeps rows where `get` is true, "nej" the rest. */
export function yesNoFilter<T>(get: (row: T) => boolean): FilterFn<T> {
  return (row, _columnId, value) => {
    if (value === "ja") return get(row.original);
    if (value === "nej") return !get(row.original);
    return true;
  };
}

/** Filter for MultiSelectFilter: keeps rows that have every selected name. */
export function hasAllSelected<T>(get: (row: T) => string[]): FilterFn<T> {
  return (row, _columnId, value) => {
    const selected = Array.isArray(value) ? (value as string[]) : [];
    const names = get(row.original);
    return selected.every((name) => names.includes(name));
  };
}

/** Small badges, or a dash when there are none. */
export function BadgeList({
  items,
  className,
}: {
  items: Array<{ key: string; name: string; iconName?: string | null; withIcon?: boolean }>;
  className?: string;
}) {
  if (items.length === 0) return <span className="text-muted-foreground">–</span>;
  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {items.map(({ key, name, iconName, withIcon }) => (
        <Badge
          key={key}
          variant="secondary"
          className="text-muted-foreground inline-flex items-center gap-1 text-xs font-normal py-0 px-1.5"
        >
          {withIcon && <CmsIcon name={iconName} className="size-3" />}
          {name}
        </Badge>
      ))}
    </div>
  );
}

/**
 * A row's "…" menu: open the item, open it in a new tab, copy its link,
 * then any extra items.
 */
export function RowActions({
  href,
  openLabel,
  openIcon: OpenIcon,
  children,
}: {
  href: string;
  openLabel: string;
  openIcon: LucideIcon;
  children?: ReactNode;
}) {
  const copyLink = () => {
    void navigator.clipboard?.writeText(`${window.location.origin}${href}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8">
          <MoreHorizontal className="size-4" />
          <span className="sr-only">Åtgärder</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={href} className="flex items-center gap-2">
            <OpenIcon className="size-4" />
            {openLabel}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
            <ExternalLink className="size-4" />
            Öppna i ny flik
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyLink} className="flex items-center gap-2">
          <Link2 className="size-4" />
          Kopiera länk
        </DropdownMenuItem>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
