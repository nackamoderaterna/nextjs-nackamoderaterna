import { PoliticalIssuesViewSwitcher } from "@/lib/components/politics/political-issues-table/PoliticalIssuesViewSwitcher";
import { Suspense } from "react";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { allPoliticalIssuesQuery } from "@/lib/queries/politik";
import { listingPageByKeyQuery } from "@/lib/queries/pages";
import { sanityFetch } from "@/lib/sanity/fetch";
import { generateMetadata as buildMetadata, getGlobalSeoDefaults } from "@/lib/utils/seo";
import { Metadata } from "next";
import { ROUTE_BASE } from "@/lib/routes";
import { buildBreadcrumbJsonLd } from "@/lib/utils/breadcrumbJsonLd";
import { ListingPageLayout } from "@/lib/components/shared/ListingPageLayout";
import { Section } from "@/lib/components/shared/Section";
import type { ListingPage } from "@/lib/types/pages";
import type { PoliticalIssueWithAreas } from "@/lib/components/politics/political-issues-table/types";
import { CmsIconsProvider } from "@/lib/icons/CmsIcon";
import { renderCmsIcons } from "@/lib/icons/renderCmsIcons";

export async function generateMetadata(): Promise<Metadata> {
  const [listing, defaults] = await Promise.all([
    sanityFetch<ListingPage>(listingPageByKeyQuery, { key: "politikSakfragor" }, ["listing-pages"]),
    getGlobalSeoDefaults(),
  ]);

  const title =
    listing?.seo?.title ||
    listing?.title ||
    "Våra sakfrågor | Nackamoderaterna";
  const description =
    listing?.seo?.description ||
    "Läs mer om våra kärnfrågor och uppfyllda vallöften inom Nacka.";

  return buildMetadata({
    title,
    description,
    image: listing?.seo?.image?.url ?? defaults.image,
    url: ROUTE_BASE.POLITICS_ISSUES,
  });
}

export const revalidate = 86400;

export default async function PolitikSakfragorPage() {
  const [allIssues, listing] = await Promise.all([
    sanityFetch<PoliticalIssueWithAreas[]>(allPoliticalIssuesQuery, {}, ["politics"]),
    sanityFetch<ListingPage>(listingPageByKeyQuery, { key: "politikSakfragor" }, ["listing-pages"]),
  ]);

  // Section title from CMS with fallback
  const title = listing?.sectionTitles?.sakfragorAll || "Alla sakfrågor";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Hem", url: "/" },
    { name: "Politik", url: ROUTE_BASE.POLITICS },
    { name: "Sakfrågor" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="bg-background">
      <ListingPageLayout
        title={listing?.title}
        intro={listing?.intro}
        fallbackTitle="Våra sakfrågor"
      >
        {allIssues.length > 0 && (
          <Section title={title} titleSize="large">
            <Suspense fallback={
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Skeleton className="h-9 w-24" />
                  <Skeleton className="h-9 w-24" />
                </div>
                <Skeleton className="h-[400px] w-full rounded-md" />
              </div>
            }>
              <CmsIconsProvider
                icons={renderCmsIcons(
                  allIssues.flatMap((issue) =>
                    (issue.politicalAreas ?? []).map((a) => a.icon?.name)
                  )
                )}
              >
                <PoliticalIssuesViewSwitcher data={allIssues} />
              </CmsIconsProvider>
            </Suspense>
          </Section>
        )}
      </ListingPageLayout>
    </div>
    </>
  );
}
