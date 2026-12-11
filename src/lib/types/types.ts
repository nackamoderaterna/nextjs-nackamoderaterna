import type { BlockImage, BlockText, BlockVideo } from "~/sanity.types";
import type { AccordionBlockProps } from "@/lib/components/blocks/AccordionBlock";
import type { ContactBlockProps } from "@/lib/components/blocks/ContactBlock";
import type { CTABlockProps } from "@/lib/components/blocks/cta-block";
import type { GeographicalAreasBlockProps } from "@/lib/components/blocks/GeographicalAreasBlock";
import type { ImageGalleryBlockProps } from "@/lib/components/blocks/ImageGalleryBlock";
import type { NewsBlockProps } from "@/lib/components/blocks/NewsBlock";
import type { PoliticalAreasBlockProps } from "@/lib/components/blocks/PoliticalAreasBlock";
import type { PoliticalIssuesBlockProps } from "@/lib/components/blocks/PoliticalIssuesBlock";
import type { BlockPoliticianDereferenced } from "@/lib/components/blocks/PoliticianReference";
import type { QuoteBlockProps } from "@/lib/components/blocks/QuoteBlock";
import type { StatsBlockProps } from "@/lib/components/blocks/StatsBlock";
import type { TwoColumnBlockProps } from "@/lib/components/blocks/TextMediaBlock";

export type { Dereferenced, WithEffectiveDate } from "./shared";

/**
 * A page-builder block as the page query returns it. Each member is the
 * props type of the component that renders it, so PageBuilder's switch on
 * `_type` narrows to the right one.
 */
export type PageBlock =
  | BlockText
  | BlockImage
  | BlockVideo
  | BlockPoliticianDereferenced
  | NewsBlockProps
  | CTABlockProps
  | StatsBlockProps
  | TwoColumnBlockProps
  | AccordionBlockProps
  | QuoteBlockProps
  | ImageGalleryBlockProps
  | ContactBlockProps
  | PoliticalAreasBlockProps
  | GeographicalAreasBlockProps
  | PoliticalIssuesBlockProps;
