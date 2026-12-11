"use client";

import dynamic from "next/dynamic";
import { LayoutGrid, Table } from "lucide-react";
import type { PoliticianWithNamnd } from "@/lib/politicians";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { ViewSwitcher } from "@/lib/components/shared/data-table/ViewSwitcher";

const PoliticiansDataTable = dynamic(
  () => import("./PoliticiansDataTable").then((mod) => mod.PoliticiansDataTable),
  {
    loading: () => (
      <div className="space-y-4">
        <div className="flex gap-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-9 w-24" />
        </div>
        <Skeleton className="h-[400px] w-full rounded-md" />
      </div>
    ),
    ssr: false,
  },
);

/** Cards (rendered on the server, passed as children) or the table. */
export function PoliticiansViewSwitcher({
  politicians,
  children,
}: {
  politicians: PoliticianWithNamnd[];
  children: React.ReactNode;
}) {
  return (
    <ViewSwitcher
      path="/politiker"
      defaultView="cards"
      views={[
        { value: "cards", label: "Kortvy", icon: LayoutGrid, content: children },
        { value: "table", label: "Tabell", icon: Table, content: <PoliticiansDataTable data={politicians} /> },
      ]}
    />
  );
}
