import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { PageBuilder } from "@/lib/components/PageBuilder";
import { PageHeader } from "@/lib/components/shared/PageHeader";
import { PageModal } from "@/lib/components/shared/PageModal";
import { pageBySlugQuery } from "@/lib/queries/pages";
import { globalSettingsQuery } from "@/lib/queries/globalSettings";
import type { GlobalSettingsData } from "@/lib/queries/globalSettings";
import { sanityFetch } from "@/lib/sanity/fetch";
import { buildImageUrl } from "@/lib/sanity/image";
import { generatePageMetadata } from "@/lib/utils/pageSeo";
import type { PageData } from "@/lib/types/pages";
import { organizationId, siteName, siteUrl, websiteId } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const page = await sanityFetch<PageData>(pageBySlugQuery, { slug: "hem" }, ["pages", "news", "politicians", "events", "politics"]);

  return generatePageMetadata(page, "Nackamoderaterna");
}

export default async function Home() {
  const [page, settings] = await Promise.all([
    sanityFetch<PageData>(pageBySlugQuery, { slug: "hem" }, ["pages", "news", "politicians", "events", "politics"]),
    sanityFetch<GlobalSettingsData>(globalSettingsQuery, {}, ["layout"]),
  ]);

  if (!page) {
    notFound();
  }

  const sameAs = settings
    ? [
        settings.socialLinks?.facebook,
        settings.socialLinks?.twitter,
        settings.socialLinks?.instagram,
        settings.socialLinks?.linkedin,
        settings.socialLinks?.tiktok,
      ].filter(Boolean)
    : [];

  const organization: Record<string, unknown> = {
    "@type": "PoliticalParty",
    "@id": organizationId,
    name: settings?.companyName ?? siteName,
    url: siteUrl,
    ...(settings?.logo && { logo: buildImageUrl(settings.logo, { width: 512 }) }),
    ...(settings?.contactInfo?.email && { email: settings.contactInfo.email }),
    ...(settings?.contactInfo?.phone && { telephone: settings.contactInfo.phone }),
    ...(sameAs.length > 0 && { sameAs }),
  };

  // Other pages refer to the organization by its @id.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: siteName,
        url: siteUrl,
        inLanguage: "sv-SE",
        publisher: { "@id": organizationId },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageModal
        modal={page.pageModal}
        pageSlug={page.slug?.current || "hem"}
      />
      <PageHeader
        title={page.title ?? undefined}
        pageHeader={page.pageHeader ?? undefined}
      />
      <PageBuilder blocks={page.blocks || []} />
    </>
  );
}
