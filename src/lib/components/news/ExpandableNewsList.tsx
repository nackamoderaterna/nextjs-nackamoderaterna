import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NewsCard } from "./NewsCard";
import { ExpandableMore } from "./ExpandableMore";
import { getEffectiveDate } from "@/lib/utils/getEffectiveDate";
import { ROUTE_BASE } from "@/lib/routes";

export type ExpandableNewsItem = {
  _id: string;
  title?: string | null;
  slug?: { current?: string } | null;
  excerpt?: string | null;
  dateOverride?: string | null;
  _createdAt?: string;
  effectiveDate?: string;
  isProtected?: boolean | null;
};

interface ExpandableNewsListProps {
  items: ExpandableNewsItem[];
  initialVisible: number;
  viewAllHref?: string;
  title?: React.ReactNode;
  titleAction?: React.ReactNode;
  /** Extra class for the wrapper (e.g. for Section spacing). */
  className?: string;
}

export function ExpandableNewsList({
  items,
  initialVisible,
  viewAllHref = ROUTE_BASE.NEWS,
  title,
  titleAction,
  className,
}: ExpandableNewsListProps) {
  const initialItems = items.slice(0, initialVisible);
  const moreItems = items.slice(initialVisible);
  const hasMore = moreItems.length > 0;

  return (
    <div className={className}>
      {(title || titleAction) && (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {title && <>{title}</>}
          {titleAction ?? (
            <Link
              href={viewAllHref}
              className="shrink-0 text-sm font-medium text-primary hover:underline flex items-center gap-1"
            >
              Alla nyheter
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}

      <div className="grid">
        {initialItems.map((item, index) => (
          <NewsCard
            key={item._id}
            isLast={!hasMore && index === initialItems.length - 1}
            date={getEffectiveDate(item)}
            slug={item.slug?.current || ""}
            title={item.title || ""}
            excerpt={item.excerpt || ""}
            isProtected={item.isProtected ?? false}
          />
        ))}
      </div>

      {hasMore && (
        <ExpandableMore>
          <div className="grid border-t border-border">
            {moreItems.map((item, index) => (
              <NewsCard
                key={item._id}
                isLast={index === moreItems.length - 1}
                date={getEffectiveDate(item)}
                slug={item.slug?.current || ""}
                title={item.title || ""}
                excerpt={item.excerpt || ""}
                isProtected={item.isProtected ?? false}
              />
            ))}
          </div>
        </ExpandableMore>
      )}
    </div>
  );
}
