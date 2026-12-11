import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  buildBreadcrumbJsonLd,
  type BreadcrumbItem,
} from "@/lib/utils/breadcrumbJsonLd";

export type { BreadcrumbItem };

/**
 * The breadcrumb trail and its BreadcrumbList JSON-LD, both built from the
 * same items. Rendered on the server, so the HTML has the real page title.
 * The last item is the current page and has no `url`.
 */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  if (items.length === 0) return null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildBreadcrumbJsonLd(items)),
        }}
      />
      <nav
        aria-label="Brödsmulor"
        className="border-b border-border bg-muted/30 py-3"
      >
        <ol className="max-w-7xl mx-auto flex items-center gap-2 px-4 md:px-6 lg:px-8 text-sm text-muted-foreground">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li
                key={`${index}-${item.name}`}
                className={`flex items-center gap-2 ${isLast ? "min-w-0 flex-1" : "shrink-0"}`}
              >
                {index > 0 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted-foreground/60"
                  />
                )}
                {isLast || !item.url ? (
                  <span
                    className="font-medium text-foreground block truncate"
                    aria-current={isLast ? "page" : undefined}
                    title={item.name}
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.url}
                    className="hover:text-foreground hover:underline transition-colors shrink-0"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
