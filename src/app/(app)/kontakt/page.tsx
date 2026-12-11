import { globalSettingsQuery } from "@/lib/queries/globalSettings";
import { listingPageByKeyQuery } from "@/lib/queries/pages";
import { sanityFetch } from "@/lib/sanity/fetch";
import { Breadcrumb, type BreadcrumbItem } from "@/lib/components/shared/Breadcrumb";
import type { Metadata } from "next";
import { GlobalSettings } from "~/sanity.types";
import { ContactPageClient } from "./ContactPageClient";
import { listingMetadata } from "@/lib/utils/seo";
import type { ListingPage } from "@/lib/types/pages";

export async function generateMetadata(): Promise<Metadata> {
  return listingMetadata("contact", {
    title: "Kontakta oss",
    description:
      "Har du frågor eller vill komma i kontakt med oss? Fyll i formuläret nedan så återkommer vi så snart som möjligt.",
    url: "/kontakt",
  });
}

export const revalidate = 86400;

export default async function ContactPage() {
  const [settings, listing] = await Promise.all([
    sanityFetch<GlobalSettings | null>(globalSettingsQuery, {}, ["layout"]),
    sanityFetch<ListingPage>(listingPageByKeyQuery, { key: "contact" }, ["listing-pages"]),
  ]);

  if (!settings) {
    return null;
  }

  const breadcrumbItems: BreadcrumbItem[] = [
    { name: "Hem", url: "/" },
    { name: "Kontakt" },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <ContactPageClient settings={settings} listing={listing} />
    </>
  );
}
