import { notFound } from "next/navigation";
import { NewsCard } from "@/lib/components/news/NewsCard";
import { ContentHero } from "@/lib/components/shared/ContentHero";
import { PolicyList } from "@/lib/components/politics/policyList";
import { ContentWithSidebar } from "@/lib/components/shared/ContentWithSidebar";
import { ResponsiveGrid } from "@/lib/components/shared/ResponsiveGrid";
import { Section } from "@/lib/components/shared/Section";
import {
  geographicalAreaPageQuery,
  allGeographicalAreaSlugsQuery,
} from "@/lib/queries/politik";
import { sanityFetch } from "@/lib/sanity/fetch";
import { buildImageUrl } from "@/lib/sanity/image";
import { generateMetadata as generateSEOMetadata } from "@/lib/utils/seo";
import { portableTextToPlainText } from "@/lib/utils/portableText";
import { Metadata } from "next";
import { PortableText } from "next-sanity";
import {
  News,
  GeographicalArea,
  Politician,
  PoliticalIssue,
} from "~/sanity.types";
import { portableTextComponents } from "@/lib/components/shared/PortableTextComponents";
import { cleanInvisibleUnicode } from "@/lib/politicians";
import { ROUTE_BASE } from "@/lib/routes";
import { Breadcrumb, type BreadcrumbItem } from "@/lib/components/shared/Breadcrumb";
import { getEffectiveDate } from "@/lib/utils/getEffectiveDate";
import { PeopleCard } from "@/lib/components/politician/PeopleCard";
import { Sidebar } from "@/lib/components/shared/Sidebar";
import { PageContainer } from "@/lib/components/shared/PageContainer";

// Generate static params for all geographical areas at build time
export async function generateStaticParams() {
  const areas = await sanityFetch<{ slug: string }[]>(allGeographicalAreaSlugsQuery, {}, ["politics"]);

  return areas.map((area) => ({
    slug: area.slug,
  }));
}

export type GeographicalAreaPage = Omit<GeographicalArea, never> & {
  latestNews: News[];
  politicalIssues: PoliticalIssue[];
  politicians: Array<
    Pick<Politician, "_id" | "name" | "slug" | "image" | "email" | "phone">
  >;
};

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await sanityFetch<GeographicalAreaPage>(geographicalAreaPageQuery, { slug }, ["politics"]);

  if (!data) {
    return generateSEOMetadata({
      title: "Område hittades inte",
      description: "Det begärda området kunde inte hittas",
    });
  }

  const imageUrl = data.image
    ? buildImageUrl(data.image, { width: 1200, height: 630 })
    : undefined;

  const descriptionText = data.description
    ? portableTextToPlainText(data.description as unknown[], 150)
    : undefined;

  return generateSEOMetadata({
    title: `${data.name}`,
    description: descriptionText
      ? `${data.name} - ${descriptionText}`
      : `Läs mer om ${data.name}`,
    image: imageUrl,
    url: `${ROUTE_BASE.AREAS}/${slug}`,
  });
}

export const revalidate = 86400;

export default async function GeographicalAreaSinglePage({ params }: Props) {
  const { slug } = await params;
  const data = await sanityFetch<GeographicalAreaPage>(geographicalAreaPageQuery, { slug }, ["politics", "news", "politicians"]);

  if (!data) {
    notFound();
  }

  // The query fetches no roles, so local politicians are listed by name.
  const sortedPoliticians = (data.politicians ?? [])
    .map((politician) => ({
      ...politician,
      name: cleanInvisibleUnicode(politician.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "sv"));

  const main = data.description ? (
    <div>
      <PortableText
        value={data.description}
        components={portableTextComponents}
      />
    </div>
  ) : null;

  const sidebar =
    data.politicalIssues?.length > 0 ? (
      <Sidebar heading="Politiska mål">
        <PolicyList policies={data.politicalIssues} />
      </Sidebar>
    ) : null;

  const breadcrumbItems: BreadcrumbItem[] = [
    { name: "Hem", url: "/" },
    { name: "Områden", url: ROUTE_BASE.AREAS },
    { name: data.name ?? slug },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <div className="bg-background flex flex-col">
      <div className="flex-1">
        <PageContainer paddingY="default">
          <ContentHero
            pageType="Område"
            title={data.name || ""}
            image={data.image}
            variant="wide"
            imagePosition="right"
          />

          <ContentWithSidebar mainContent={main} sidebarContent={sidebar} />

          {/* Current News Section */}
          {data.latestNews.length > 0 && (
            <Section title={`Senaste nytt om ${data.name}`}>
              <div className="grid">
                {data.latestNews.map((news, index) => (
                  <NewsCard
                    key={news._id}
                    date={getEffectiveDate(news)}
                    slug={news.slug?.current || ""}
                    title={news.title || ""}
                    isLast={index === data.latestNews.length - 1}
                    excerpt={news.excerpt || ""}
                  isProtected={news.isProtected ?? false}
                  />
                ))}
              </div>
            </Section>
          )}

          {/* Local Politicians Section */}
          {sortedPoliticians.length > 0 && (
            <Section title="Lokala politiker">
              <ResponsiveGrid cols={4}>
                {sortedPoliticians.map((politician) => (
                  <PeopleCard
                    key={politician._id}
                    name={politician.name}
                    image={politician.image}
                    slug={politician.slug?.current || ""}
                    size="large"
                    email={politician.email}
                    phone={politician.phone}
                  />
                ))}
              </ResponsiveGrid>
            </Section>
          )}
        </PageContainer>
      </div>
    </div>
    </>
  );
}
