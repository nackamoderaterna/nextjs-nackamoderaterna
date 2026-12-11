"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/lib/components/ui/button";

/**
 * The collapsed extra items of ExpandableNewsList and their "Visa fler"
 * button. The items are rendered on the server and passed in as children,
 * so the cards (and their icons) stay out of the client bundle.
 */
export function ExpandableMore({ children }: { children: ReactNode }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <div
        className={`
          overflow-hidden transition-[max-height] duration-300 ease-in-out
          ${isExpanded ? "max-h-[5000px]" : "max-h-0"}
        `}
        {...(!isExpanded ? { inert: true } : undefined)}
      >
        {children}
      </div>

      <div className="flex justify-center pt-6">
        <Button
          variant="outline"
          size="lg"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          className="gap-2"
        >
          {isExpanded ? "Visa färre" : "Visa fler"}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </Button>
      </div>
    </>
  );
}
