import { TextBlock } from "./blocks/textBlock";
import { ImageBlock } from "./blocks/imageBlock";
import VideoBlock from "./blocks/videoBlock";
import type { PageBlock } from "@/lib/types/types";
import { PoliticianReferenceBlock } from "./blocks/PoliticianReference";
import { NewsBlock } from "./blocks/NewsBlock";
import { StatsBlock } from "./blocks/StatsBlock";
import { TextMediaBlock } from "./blocks/TextMediaBlock";
import { AccordionBlock } from "./blocks/AccordionBlock";
import { QuoteBlock } from "./blocks/QuoteBlock";
import { ImageGalleryBlock } from "./blocks/ImageGalleryBlock";
import { CTABlock } from "./blocks/cta-block";
import { ContactBlock } from "./blocks/ContactBlock";
import { PoliticalAreasBlock } from "./blocks/PoliticalAreasBlock";
import { GeographicalAreasBlock } from "./blocks/GeographicalAreasBlock";
import { PoliticalIssuesBlock } from "./blocks/PoliticalIssuesBlock";
import { AnimateOnScroll } from "./shared/AnimateOnScroll";

/** Blocks rendered without the scroll animation, so they show before hydration. */
const EAGER_BLOCKS = 2;

interface PageBuilderProps {
  blocks: PageBlock[];
}

function isFullBleed(block: PageBlock): boolean {
  return (
    block._type === "block.cta" && (block.layout ?? "fullWidth") === "fullWidth"
  );
}

function renderBlock(block: PageBlock) {
  switch (block._type) {
    case "block.text":
      return <TextBlock block={block} />;
    case "block.image":
      return <ImageBlock block={block} />;
    case "block.video":
      return <VideoBlock block={block} />;
    case "block.politician":
      return <PoliticianReferenceBlock block={block} />;
    case "block.news":
      return <NewsBlock block={block} />;
    case "block.cta":
      return <CTABlock block={block} />;
    case "block.stats":
      return <StatsBlock block={block} />;
    case "block.twoColumn":
      return <TextMediaBlock block={block} />;
    case "block.accordion":
      return <AccordionBlock block={block} />;
    case "block.quote":
      return <QuoteBlock block={block} />;
    case "block.imageGallery":
      return <ImageGalleryBlock block={block} />;
    case "block.contact":
      return <ContactBlock block={block} />;
    case "block.politicalAreas":
      return <PoliticalAreasBlock block={block} />;
    case "block.geographicalAreas":
      return <GeographicalAreasBlock block={block} />;
    case "block.politicalIssues":
      return <PoliticalIssuesBlock block={block} />;
    default:
      return null;
  }
}

export function PageBuilder({ blocks }: PageBuilderProps) {
  if (!blocks || blocks.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      {blocks.map((block, index) => {
        const key = `${block._type}-${index}`;
        const content = renderBlock(block);

        if (!content) return null;

        const fullBleed = isFullBleed(block);

        const inner = fullBleed ? (
          content
        ) : (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {content}
          </div>
        );

        // The first blocks are usually above the fold: render them visible
        // right away instead of waiting for JavaScript to fade them in.
        if (index < EAGER_BLOCKS) {
          return <div key={key}>{inner}</div>;
        }

        return <AnimateOnScroll key={key}>{inner}</AnimateOnScroll>;
      })}
    </div>
  );
}
