import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/lib/components/ui/button";
import { SanityImage } from "./SanityImage";
import { renderLucideIcon } from "@/lib/utils/iconUtils";
import type { PageHeaderData } from "@/lib/types/pages";
import { resolveButtonLink } from "@/lib/utils/linkUtils";

export type { PageHeaderData };

/** A CMS page's header (home and landing pages), edited in Sanity. */
type PageVariantProps = {
  variant?: "page";
  /** Shown when pageHeader.header is not set. */
  title?: string;
  pageHeader?: PageHeaderData | null;
};

/** The header of a content page: politician, event, area, category, issue. */
type ContentVariantProps = {
  variant: "content";
  title: string;
  /** Small label above the title (e.g. "Område", "Evenemang"). */
  pageType?: string | null;
  image?: unknown;
  /** Shown instead of an image when there is none. */
  icon?: { name?: string | null } | null;
  subtitle?: ReactNode;
  subtitleHref?: string;
  /** Image to the left (default) or right of the text. */
  imagePosition?: "left" | "right";
  /** "default": a compact image; "wide": a larger landscape image. */
  imageSize?: "default" | "wide";
  /** Rendered below the header, above its bottom border. */
  children?: ReactNode;
};

type PageHeaderProps = PageVariantProps | ContentVariantProps;

/** The page's hero: an h1 with an image (or icon) and supporting text. */
export function PageHeader(props: PageHeaderProps) {
  return props.variant === "content" ? <ContentHeader {...props} /> : <CmsPageHeader {...props} />;
}

// Image height classes based on Sanity imageHeight field
const imageHeightClasses: Record<string, string> = {
  small: "min-h-[280px] md:min-h-[300px]",
  medium: "min-h-[350px] md:min-h-[400px]",
  large: "min-h-[420px] md:min-h-[500px]",
  fullscreen: "min-h-[500px] md:min-h-[600px]",
};

function CmsPageHeader({ title, pageHeader }: PageVariantProps) {
  const displayTitle = (pageHeader?.header?.trim() || title) ?? undefined;
  const description =
    typeof pageHeader?.description === "string" ? pageHeader.description : undefined;
  const headerImage = pageHeader?.image;
  const ctaButton = pageHeader?.ctaButton;
  const imageHeight = pageHeader?.imageHeight || "medium";

  const ctaIcon = renderLucideIcon(ctaButton?.icon?.name, { className: "h-4 w-4" });
  const { href: ctaHref, isExternal: ctaIsExternal } = ctaButton
    ? resolveButtonLink(ctaButton)
    : { href: null, isExternal: false };

  const textContent = (
    <div className="flex flex-col max-w-sm justify-center gap-4">
      {displayTitle && (
        <h1 className="text-3xl font-bold text-foreground md:text-4xl lg:text-5xl animate-in fade-in slide-in-from-bottom-4 duration-500">
          {displayTitle}
        </h1>
      )}
      {description && (
        <p className="text-base leading-relaxed text-muted-foreground whitespace-pre-line md:text-lg animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
          {description}
        </p>
      )}
      {ctaButton?.label && ctaHref && (
        <div className="mt-2 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <Button asChild size="lg">
            {ctaIsExternal ? (
              <a href={ctaHref} target="_blank" rel="noopener noreferrer">
                {ctaIcon}
                {ctaButton.label}
              </a>
            ) : (
              <Link href={ctaHref}>
                {ctaIcon}
                {ctaButton.label}
              </Link>
            )}
          </Button>
        </div>
      )}
    </div>
  );

  if (headerImage == null) {
    return (
      <div className="w-full border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">{textContent}</div>
      </div>
    );
  }

  const heightClass = imageHeightClasses[imageHeight] || imageHeightClasses.medium;

  return (
    <div className="w-full border-b mb-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="flex flex-col md:flex-row gap-6 md:gap-12 items-stretch">
          <div className="flex items-center md:flex-shrink-0">{textContent}</div>
          <div
            className={`relative flex-1 rounded overflow-hidden order-first md:order-none ${heightClass} animate-in fade-in slide-in-from-bottom-6 duration-700 sm:max-h-96 `}
          >
            <SanityImage
              image={headerImage}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 60vw"
              className="object-cover"
              preload
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ContentHeader({
  title,
  pageType,
  image,
  icon,
  subtitle,
  subtitleHref,
  imagePosition = "left",
  imageSize = "default",
  children,
}: ContentVariantProps) {
  const iconNode = renderLucideIcon(icon?.name, { className: "h-7 w-7 text-brand-primary" });
  const showImage = !!image;
  const showIcon = !showImage && !!iconNode;
  const isRight = imagePosition === "right";
  const isWide = imageSize === "wide";

  const imageClasses = isWide
    ? "aspect-[16/9] max-h-[320px] w-full lg:max-w-lg lg:max-h-[280px]"
    : isRight
      ? "aspect-[4/3] max-w-md w-full lg:w-80 lg:h-auto"
      : "h-auto aspect-square max-w-sm w-full lg:w-64 lg:h-64";

  const imageSourceWidth = isWide ? 800 : isRight ? 640 : 512;
  const imageSourceHeight = isWide ? 450 : isRight ? 480 : 512;
  const imageSizes = isWide
    ? "(max-width: 1023px) 100vw, 512px"
    : isRight
      ? "(max-width: 1023px) 448px, 320px"
      : "(max-width: 1023px) 384px, 256px";

  return (
    <section className="border-b border-border rounded-lg pb-6 mb-6 flex flex-col gap-4">
      <div
        className={`flex flex-col ${isRight ? "md:flex-row-reverse" : "md:flex-row"} items-start justify-start md:justify-center md:items-center gap-4`}
      >
        {showImage ? (
          <div className={`relative rounded overflow-hidden shrink-0 ${imageClasses}`}>
            <SanityImage
              image={image}
              alt=""
              fill
              preload
              sourceWidth={imageSourceWidth}
              sourceHeight={imageSourceHeight}
              className="object-cover rounded"
              sizes={imageSizes}
            />
          </div>
        ) : showIcon ? (
          <div className="flex md:h-24 md:w-24 h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-brand-primary/10">
            {iconNode}
          </div>
        ) : null}
        <div className="flex flex-col gap-2 w-full ">
          {pageType ? (
            <p className="text-sm text-muted-foreground uppercase tracking-wider">{pageType}</p>
          ) : null}
          <h1 className="text-4xl font-bold text-foreground">{title}</h1>
          {subtitle && subtitleHref && typeof subtitle === "string" ? (
            <Link
              href={subtitleHref}
              className="text-base text-muted-foreground hover:text-primary transition-colors"
            >
              {subtitle}
            </Link>
          ) : subtitle ? (
            <div className="text-base text-muted-foreground">{subtitle}</div>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}
