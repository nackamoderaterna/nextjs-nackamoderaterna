"use client";

import { useCallback, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/lib/components/ui/tabs";

export type View = {
  value: string;
  label: string;
  icon: LucideIcon;
  content: ReactNode;
};

/**
 * Tabs between views of a list (cards, table). The chosen view is kept in
 * the URL as ?view=…, left out for the default view.
 */
export function ViewSwitcher({
  path,
  views,
  defaultView,
}: {
  path: string;
  views: View[];
  defaultView: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const param = searchParams.get("view");
  const view = views.some((v) => v.value === param) ? param! : defaultView;

  const handleViewChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === defaultView) params.delete("view");
      else params.set("view", value);
      const qs = params.toString();
      router.push(qs ? `${path}?${qs}` : path);
    },
    [searchParams, router, path, defaultView],
  );

  return (
    <Tabs value={view} onValueChange={handleViewChange} className="w-full">
      <TabsList className="mb-6">
        {views.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value} className="gap-2">
            <Icon className="size-4" />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {views.map(({ value, content }) => (
        <TabsContent key={value} value={value} className="mt-0">
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
