import { GeographicalAreaCard } from "@/lib/components/politics/geographicalAreaCard";
import { politikPageQuery } from "@/lib/queries/politik";
import { listingPageByKeyQuery } from "@/lib/queries/pages";
import { sanityFetch } from "@/lib/sanity/fetch";
import { listingMetadata } from "@/lib/utils/seo";
import { Metadata } from "next";
import { ROUTE_BASE } from "@/lib/routes";
import { Breadcrumb, type BreadcrumbItem } from "@/lib/components/shared/Breadcrumb";
import { ResponsiveGrid } from "@/lib/components/shared/ResponsiveGrid";
import { Section } from "@/lib/components/shared/Section";
import { ListingPageLayout } from "@/lib/components/shared/ListingPageLayout";
import { GeographicalArea } from "~/sanity.types";
import type { ListingPage } from "@/lib/types/pages";

export async function generateMetadata(): Promise<Metadata> {
  return listingMetadata("politikOmrade", {
    title: "Geografiska områden",
    description:
      "Läs mer om våra geografiska områden och vad vi gör för din del av Nacka.",
    url: ROUTE_BASE.AREAS,
  });
}

export const revalidate = 86400;

type PoliticsPageData = {
  geographicalAreas: GeographicalArea[];
};

export default async function OmradePage() {
  const [data, listing] = await Promise.all([
    sanityFetch<PoliticsPageData>(politikPageQuery, {}, ["politics"]),
    sanityFetch<ListingPage>(listingPageByKeyQuery, { key: "politikOmrade" }, ["listing-pages"]),
  ]);

  const breadcrumbItems: BreadcrumbItem[] = [
    { name: "Hem", url: "/" },
    { name: "Områden" },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <div className="bg-background">
      <ListingPageLayout
        title={listing?.title}
        intro={listing?.intro}
        fallbackTitle="Geografiska områden"
      >
        <Section>
          <ResponsiveGrid cols={2}>
            {data.geographicalAreas.map((area) => (
              <GeographicalAreaCard
                key={area._id}
                title={area.name || ""}
                image={area.image}
                slug={area.slug?.current || ""}
              />
            ))}
          </ResponsiveGrid>
        </Section>
      </ListingPageLayout>
    </div>
    </>
  );
}
