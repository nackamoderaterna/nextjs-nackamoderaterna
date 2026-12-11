"use client";

import dynamic from "next/dynamic";
import { LayoutGrid, Table } from "lucide-react";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { ResponsiveGrid } from "@/lib/components/shared/ResponsiveGrid";
import { ViewSwitcher } from "@/lib/components/shared/data-table/ViewSwitcher";
import { ROUTE_BASE } from "@/lib/routes";
import { PoliticalIssueItem } from "../PoliticalIssueItem";
import type { PoliticalIssueWithAreas } from "./types";

const PoliticalIssuesDataTable = dynamic(
  () => import("./PoliticalIssuesDataTable").then((mod) => mod.PoliticalIssuesDataTable),
  {
    loading: () => (
      <div className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-9 w-48" />
        </div>
        <Skeleton className="h-[400px] w-full rounded-md" />
      </div>
    ),
    ssr: false,
  },
);

/** The issues as a table (default) or as cards. */
export function PoliticalIssuesViewSwitcher({ data }: { data: PoliticalIssueWithAreas[] }) {
  const cards = (
    <ResponsiveGrid cols={3}>
      {data.map((issue) => (
        <PoliticalIssueItem
          key={issue._id}
          title={issue.question || ""}
          description={issue.description}
          politicalAreas={issue.politicalAreas}
          geographicalAreas={issue.geographicalAreas ?? []}
          issueSlug={issue.slug?.current}
          fulfilled={!!issue.fulfilled}
          featured={!!issue.featured}
        />
      ))}
    </ResponsiveGrid>
  );

  return (
    <ViewSwitcher
      path={ROUTE_BASE.POLITICS_ISSUES}
      defaultView="table"
      views={[
        { value: "table", label: "Tabell", icon: Table, content: <PoliticalIssuesDataTable data={data} /> },
        { value: "cards", label: "Kortvy", icon: LayoutGrid, content: cards },
      ]}
    />
  );
}
