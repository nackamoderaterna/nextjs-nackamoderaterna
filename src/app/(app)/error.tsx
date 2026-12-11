"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/lib/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="w-full">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          Något gick fel
        </h1>
        <p className="text-sm md:text-base text-muted-foreground max-w-lg leading-relaxed">
          Sidan kunde inte laddas just nu. Försök igen om en stund.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => reset()}>
            <RotateCcw className="size-3.5" />
            Försök igen
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/">
              <ArrowLeft className="size-3.5" />
              Till startsidan
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
