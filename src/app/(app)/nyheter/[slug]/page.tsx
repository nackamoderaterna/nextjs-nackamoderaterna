import { notFound } from "next/navigation";
import { JsonLd } from "@/lib/components/shared/JsonLd";
import { sanityFetch } from "@/lib/sanity/fetch";
import { NewsExpanded } from "@/lib/types/news";
import { newsQuery, allNewsSlugsQuery, readMoreNewsQuery } from "@/lib/queries/nyheter";
import { NewsArticleImage } from "@/lib/components/news/NewsArticleImage";
import { Section } from "@/lib/components/shared/Section";
import { formatDate } from "@/lib/utils/dateUtils";
import { PortableText } from "next-sanity";
import { NewsSidebar } from "@/lib/components/news/NewsSidebar";
import { NewsVariantBadge } from "@/lib/components/news/NewsVariantBadge";
import { portableTextComponents } from "@/lib/components/shared/PortableTextComponents";
import { Metadata } from "next";
import { buildImageUrl } from "@/lib/sanity/image";
import {
  generateMetadata as generateSEOMetadata,
  getGlobalSeoDefaults,
} from "@/lib/utils/seo";
import { ROUTE_BASE } from "@/lib/routes";
import { Breadcrumb, type BreadcrumbItem } from "@/lib/components/shared/Breadcrumb";
import Link from "next/link";
import { NewsCard } from "@/lib/components/news/NewsCard";
import { getLucideIcon } from "@/lib/utils/iconUtils";
import { organizationId, siteUrl } from "@/lib/site";
import { Lock } from "lucide-react";
import { Badge } from "@/lib/components/ui/badge";
import { ProtectedArticle } from "@/lib/components/news/ProtectedArticle";
import { ProtectedArticleProvider } from "@/lib/components/news/ProtectedArticleContext";
import type { RelatedNewsItem } from "@/lib/types/news";

// Generate static params for all news articles at build time
export async function generateStaticParams() {
  const news = await sanityFetch<{ slug: string }[]>(allNewsSlugsQuery, {}, ["news"]);

  return news.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [news, defaults] = await Promise.all([
    sanityFetch<NewsExpanded>(newsQuery, { slug }, ["news"]),
    getGlobalSeoDefaults(),
  ]);

  if (!news) {
    return generateSEOMetadata({
      title: "Artikel hittades inte",
      description: "Den begärda artikeln kunde inte hittas",
    });
  }

  const imageUrl =
    news.mainImage && (news.mainImage as { asset?: unknown }).asset
      ? buildImageUrl(news.mainImage, { width: 1200, height: 630 })
      : defaults.image;

  const metadata = generateSEOMetadata({
    title: `${news.title}`,
    description: news.excerpt || undefined,
    image: imageUrl,
    url: `${ROUTE_BASE.NEWS}/${slug}`,
    type: "article",
    publishedTime: news.effectiveDate,
    modifiedTime: news._updatedAt,
  });

  // Keep protected articles out of search results.
  return news.isProtected
    ? { ...metadata, robots: { index: false, follow: true } }
    : metadata;
}

export const revalidate = 86400;

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const news = await sanityFetch<NewsExpanded>(newsQuery, { slug }, ["news"]);

  if (!news) {
    notFound();
  }

  // Suggestions under the password form of a protected article
  const readMore = news.isProtected
    ? await sanityFetch<RelatedNewsItem[]>(
        readMoreNewsQuery,
        { slug, areaIds: (news.politicalAreas ?? []).map((area) => area._id) },
        ["news"],
      )
    : [];

  const imageUrl =
    news.mainImage && (news.mainImage as { asset?: unknown }).asset
      ? buildImageUrl(news.mainImage, { width: 1200, height: 630 })
      : undefined;

  const breadcrumbItems: BreadcrumbItem[] = [
    { name: "Hem", url: "/" },
    { name: "Nyheter", url: ROUTE_BASE.NEWS },
    { name: news.title ?? slug },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    datePublished: news.effectiveDate,
    dateModified:
      news._updatedAt ||
      news.effectiveDate,
    image: imageUrl,
    description: news.excerpt || undefined,
    url: `${siteUrl}${ROUTE_BASE.NEWS}/${slug}`,
    author: { "@id": organizationId },
    publisher: { "@id": organizationId },
  };

  const publicBody =
    news.body && news.body.length > 0 ? (
      <div className="max-w-3xl">
        <PortableText value={news.body} components={portableTextComponents} />
      </div>
    ) : null;

  const articleLayout = (body: React.ReactNode) => (
    <div className="flex flex-col lg:flex-row gap-8 mb-16">
      <div className="flex-1 min-w-0">{body}</div>
      <aside className="lg:w-1/3 max-w-sm shrink-0">
        <NewsSidebar news={news} currentSlug={slug} />
      </aside>
    </div>
  );

  const headerContent = (
    <div className="flex flex-col gap-3 w-full">
      {((news.variant && news.variant !== "default") || news.isProtected) && (
        <div className="flex flex-wrap items-center gap-2">
          {news.variant && news.variant !== "default" && (
            <NewsVariantBadge variant={news.variant} />
          )}
          {news.isProtected && (
            <Badge variant="outline" className="text-sm font-medium gap-1.5">
              <Lock className="size-3.5" aria-hidden="true" />
              Lösenordsskyddad
            </Badge>
          )}
        </div>
      )}
      <h1 className="text-3xl md:text-4xl font-bold text-foreground text-balance break-words">
        {news.title}
      </h1>
      {news.politicalAreas && news.politicalAreas.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {news.politicalAreas.map((area) => {
            const Icon = area.icon?.name ? getLucideIcon(area.icon.name) : null;
            return (
              <Link
                href={`${ROUTE_BASE.POLITICS_CATEGORY}/${area.slug?.current || ""}`}
                key={area._id}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 transition-colors text-sm"
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" />}
                {area.name}
              </Link>
            );
          })}
        </div>
      )}
      <time
        dateTime={news.effectiveDate}
        className="text-sm text-muted-foreground"
      >
        {formatDate(news.effectiveDate)}
      </time>
      {news.excerpt && (
        <p className="text-xl max-w-3xl text-muted-foreground mt-2">
          {news.excerpt}
        </p>
      )}
    </div>
  );

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <JsonLd data={jsonLd} />
      <div className="max-w-7xl mx-auto mt-8 px-4">
        {/* Header: metadata left + image right */}
        <div className="flex flex-col md:flex-row items-center gap-6 border-b border-border pb-6 mb-8">
          {headerContent}
          {news.mainImage && (
            <div className="shrink-0 w-full md:w-72 lg:w-96">
              <NewsArticleImage news={news} />
            </div>
          )}
        </div>

        {/* Body: the public text, then (if protected) the password gate + sidebar */}
        {news.isProtected ? (
          <ProtectedArticleProvider slug={slug}>
            {articleLayout(
              <>
                {publicBody}
                <div className={publicBody ? "mt-8" : undefined}>
                  <ProtectedArticle
                    afterPublicText={!!publicBody}
                    readMore={
                      readMore.length > 0 && (
                        <Section
                          title="Läs vidare"
                          className="mt-10"
                          aria-label="Läs vidare"
                        >
                          <div className="rounded-lg overflow-hidden">
                            <div className="grid">
                              {readMore.map((item, index) => (
                                <NewsCard
                                  key={item._id}
                                  title={item.title || ""}
                                  isLast={index === readMore.length - 1}
                                  date={item.effectiveDate}
                                  slug={item.slug?.current || ""}
                                  excerpt={item.excerpt || ""}
                              />
                              ))}
                            </div>
                          </div>
                        </Section>
                      )
                    }
                  />
                </div>
              </>,
            )}
          </ProtectedArticleProvider>
        ) : (
          articleLayout(publicBody)
        )}

        {news.relatedByPoliticalArea &&
          news.relatedByPoliticalArea.length > 0 && (
            <Section
              title="Relaterade nyheter"
              className="mt-16"
              aria-label="Relaterade nyheter"
            >
              <div className="rounded-lg overflow-hidden">
                <div className="grid">
                  {news.relatedByPoliticalArea.map((item, index) => (
                    <NewsCard
                      key={item._id}
                      title={item.title || ""}
                      isLast={index === news.relatedByPoliticalArea!.length - 1}
                      date={item.effectiveDate}
                      slug={item.slug?.current || ""}
                      excerpt={item.excerpt || ""}
                  />
                  ))}
                </div>
              </div>
            </Section>
          )}
      </div>
    </>
  );
}
