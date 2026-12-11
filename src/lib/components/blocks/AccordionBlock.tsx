"use client";

import { PortableText } from "next-sanity";
import type { RichText } from "@/lib/types/shared";
import Block from "./Block";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/lib/components/ui/accordion";
import { portableTextComponents } from "../shared/PortableTextComponents";
import { BlockHeading, getBlockHeading } from "./BlockHeading";

interface AccordionItemData {
  title: string;
  content: RichText;
}

export interface AccordionBlockProps {
  _type: "block.accordion";
  heading?: { title?: string | null; subtitle?: string | null } | string;
  description?: string;
  items: AccordionItemData[];
  allowMultiple?: boolean;
}

export function AccordionBlock({ block }: { block: AccordionBlockProps }) {
  const allowMultiple = block.allowMultiple ?? false;
  const { title, subtitle, anchorId } = getBlockHeading(block);

  return (
    <Block>
      <div className="max-w-3xl mx-auto">
      <BlockHeading
        title={title}
        subtitle={subtitle}
        anchorId={anchorId}
        subtitleMaxWidth="none"
        className="mb-12"
      />
      <Accordion
        type={allowMultiple ? "multiple" : "single"}
        {...(!allowMultiple && { collapsible: true })}
        className="space-y-0"
      >
        {block.items?.map((item, index) => (
          <AccordionItem
            key={index}
            value={`item-${index}`}
            className="border-b border-border"
          >
            <AccordionTrigger className="px-0 py-6 text-left font-semibold text-lg hover:no-underline [&[data-state=open]]:border-b-0">
              {item.title}
            </AccordionTrigger>
            <AccordionContent className="px-0">
              <div className="pt-2">
                <PortableText
                  value={item.content}
                  components={portableTextComponents}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      </div>
    </Block>
  );
}
