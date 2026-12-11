import { globalSettingsQuery } from "@/lib/queries/globalSettings";
import { listingPageByKeyQuery } from "@/lib/queries/pages";
import { sanityFetch } from "@/lib/sanity/fetch";
import { buildBreadcrumbJsonLd } from "@/lib/utils/breadcrumbJsonLd";
import type { Metadata } from "next";
import { GlobalSettings } from "~/sanity.types";
import { ContactPageClient } from "./ContactPageClient";
import { generateMetadata as buildMetadata, getGlobalSeoDefaults } from "@/lib/utils/seo";
import { ROUTE_BASE } from "@/lib/routes";
import type { ListingPage } from "@/lib/types/pages";

export async function generateMetadata(): Promise<Metadata> {
  const [listing, defaults] = await Promise.all([
    sanityFetch<ListingPage>(listingPageByKeyQuery, { key: "contact" }, ["listing-pages"]),
    getGlobalSeoDefaults(),
  ]);

  const title =
    listing?.seo?.title ||
    listing?.title ||
    "Kontakta oss | Nackamoderaterna";
  const description =
    listing?.seo?.description ||
    "Har du frågor eller vill komma i kontakt med oss? Fyll i formuläret nedan så återkommer vi så snart som möjligt.";

  return buildMetadata({
    title,
    description,
    image: listing?.seo?.image?.url ?? defaults.image,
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

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Hem", url: "/" },
    { name: "Kontakt" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ContactPageClient settings={settings} listing={listing} />
    </>
  );
}
