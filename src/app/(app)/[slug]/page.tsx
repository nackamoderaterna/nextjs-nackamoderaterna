import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { PageBuilder } from "@/lib/components/PageBuilder";
import { PageModal } from "@/lib/components/shared/PageModal";
import { PageHeader } from "@/lib/components/shared/PageHeader";
import { pageBySlugQuery, allPageSlugsQuery } from "@/lib/queries/pages";
import { sanityFetch } from "@/lib/sanity/fetch";
import { generatePageMetadata } from "@/lib/utils/pageSeo";
import { Breadcrumb, type BreadcrumbItem } from "@/lib/components/shared/Breadcrumb";
import type { PageData } from "@/lib/types/pages";

export const revalidate = 86400;

// Generate static params for all pages at build time
export async function generateStaticParams() {
  const pages = await sanityFetch<{ slug: string }[]>(allPageSlugsQuery, {}, ["pages"]);
  
  return pages.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await sanityFetch<PageData>(pageBySlugQuery, { slug }, ["pages", "news", "politicians", "events", "politics"]);

  return generatePageMetadata(page, "Sidan hittades inte");
}

export default async function SanityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const page = await sanityFetch<PageData>(pageBySlugQuery, { slug }, ["pages", "news", "politicians", "events", "politics"]);

  if (!page) {
    notFound();
  }

  const breadcrumbItems: BreadcrumbItem[] = [
    { name: "Hem", url: "/" },
    { name: page.title ?? slug },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <PageModal modal={page.pageModal} pageSlug={page.slug?.current || slug} />
      <PageHeader
        title={page.title ?? undefined}
        pageHeader={page.pageHeader ?? undefined}
      />
      <PageBuilder blocks={page.blocks || []} />
    </>
  );
}

