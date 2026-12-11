import { NewsListing } from "@/app/(app)/nyheter/NewsListing";
import { listingMetadata } from "@/lib/utils/seo";
import { Metadata } from "next";
import { Breadcrumb, type BreadcrumbItem } from "@/lib/components/shared/Breadcrumb";

export async function generateMetadata({
  searchParams,
}: NewsPageProps): Promise<Metadata> {
  const { page } = await searchParams;
  const pageNumber = Number(page);
  // Each paginated page is its own canonical; filters are left out.
  const url =
    Number.isInteger(pageNumber) && pageNumber > 1
      ? `/nyheter?page=${pageNumber}`
      : "/nyheter";

  return listingMetadata("news", {
    title: "Nyheter",
    description: "Läs de senaste nyheterna från Nackamoderaterna",
    url,
  });
}

export const revalidate = 86400;

interface NewsPageProps {
  searchParams: Promise<{ page?: string; area?: string; type?: string }>;
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const area = params.area || null;
  const type = params.type || null;
  const currentPage = Math.max(1, parseInt(params.page ?? "1", 10));

  const breadcrumbItems: BreadcrumbItem[] = [
    { name: "Hem", url: "/" },
    { name: "Nyheter" },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <NewsListing areaSlug={area} typeParam={type} currentPage={currentPage} />
    </>
  );
}
