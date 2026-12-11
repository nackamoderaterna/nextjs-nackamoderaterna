"use client";

import { useMemo } from "react";
import { MapPin, Tag } from "lucide-react";
import { DataTable } from "@/lib/components/shared/data-table/DataTable";
import { MultiSelectFilter, ToggleFilters } from "@/lib/components/shared/data-table/filters";
import type { FilterOption } from "@/lib/components/shared/data-table/types";
import { politicalIssuesColumns } from "./columns";
import type { PoliticalIssueWithAreas } from "./types";

const COLUMN_WIDTHS = {
  fraga: "min-w-[260px]",
  politiskaOmraden: "min-w-[260px]",
  actions: "w-0 min-w-0 whitespace-nowrap",
};

function uniqueOptions(
  areas: Array<{ name: string; icon?: { name?: string } | null }>,
): FilterOption[] {
  const byName = new Map<string, FilterOption>();
  for (const area of areas) {
    if (area.name && !byName.has(area.name)) {
      byName.set(area.name, { name: area.name, iconName: area.icon?.name ?? null });
    }
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name, "sv"));
}

export function PoliticalIssuesDataTable({ data }: { data: PoliticalIssueWithAreas[] }) {
  const categories = useMemo(() => uniqueOptions(data.flatMap((i) => i.politicalAreas ?? [])), [data]);
  const geoAreas = useMemo(() => uniqueOptions(data.flatMap((i) => i.geographicalAreas ?? [])), [data]);

  return (
    <DataTable
      data={data}
      columns={politicalIssuesColumns}
      hiddenColumns={["kernfraga", "geografiskaOmraden"]}
      columnWidths={COLUMN_WIDTHS}
      searchFields={(issue) => [
        issue.question,
        (issue.politicalAreas ?? []).map((a) => a.name ?? "").join(" "),
        (issue.geographicalAreas ?? []).map((a) => a.name ?? "").join(" "),
      ]}
      searchPlaceholder="Sök sakfråga..."
      countLabel="sakfrågor"
      emptyMessage="Inga sakfrågor matchar sökningen eller filtren."
      toolbar={(table, search) => (
        <div className="flex flex-wrap w-full items-end gap-2 gap-y-4">
          {search}
          <div className="flex gap-2 w-full max-w-lg">
            <MultiSelectFilter
              table={table}
              columnId="politiskaOmraden"
              label="Kategori"
              icon={Tag}
              placeholder="Välj kategori..."
              emptyText="Inga kategorier hittades."
              options={categories}
              withIcons
              className="w-full"
              chipsClassName="w-full max-w-sm"
              contentClassName="min-w-72 sm:min-w-80"
            />
            <MultiSelectFilter
              table={table}
              columnId="geografiskaOmraden"
              label="Område"
              icon={MapPin}
              placeholder="Välj område..."
              emptyText="Inga områden hittades."
              options={geoAreas}
              className="w-full"
              chipsClassName="w-full max-w-md"
              contentClassName="min-w-56 sm:min-w-64"
            />
          </div>
          <ToggleFilters
            table={table}
            columns={[{ id: "kernfraga", label: "Kärnfråga" }]}
            buttonLabel="Kärnfråga"
            ariaLabel="Kärnfrågorfilter"
            clearLabel="Rensa kärnfrågorfilter"
            contentClassName="min-w-40"
          />
        </div>
      )}
    />
  );
}
