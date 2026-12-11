"use client";

import { useMemo } from "react";
import { Tag } from "lucide-react";
import { DataTable } from "@/lib/components/shared/data-table/DataTable";
import { MultiSelectFilter, ToggleFilters } from "@/lib/components/shared/data-table/filters";
import type { FilterOption, UrlStateConfig } from "@/lib/components/shared/data-table/types";
import { cleanInvisibleUnicode, type PoliticianWithNamnd } from "@/lib/politicians";
import { politicalAreasOf, politiciansColumns } from "./columns";

const ROLE_FILTERS = [
  { id: "kommunalrad", label: "Kommunalråd" },
  { id: "partistyrelse", label: "Föreningsstyrelse" },
  { id: "kommunfullmaktige", label: "Kommunfullmäktige" },
  { id: "namndLedare", label: "Gruppledare" },
];

const URL_STATE: UrlStateConfig = {
  path: "/politiker",
  params: [
    ...ROLE_FILTERS.map(({ id }) => ({ columnId: id, param: id, type: "yesNo" as const })),
    { columnId: "politiskaOmraden", param: "categories", type: "list" },
  ],
};

const COLUMN_WIDTHS = {
  namn: "min-w-[220px]",
  boendeomrade: "min-w-[180px]",
  politiskaOmraden: "min-w-[260px]",
  actions: "w-0 min-w-0 whitespace-nowrap",
};

function uniqueCategories(data: PoliticianWithNamnd[]): FilterOption[] {
  const byName = new Map<string, FilterOption>();
  for (const area of data.flatMap(politicalAreasOf)) {
    if (!byName.has(area.name)) byName.set(area.name, area);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name, "sv"));
}

export function PoliticiansDataTable({ data }: { data: PoliticianWithNamnd[] }) {
  const categories = useMemo(() => uniqueCategories(data), [data]);

  return (
    <DataTable
      data={data}
      columns={politiciansColumns}
      hiddenColumns={ROLE_FILTERS.map(({ id }) => id)}
      columnWidths={COLUMN_WIDTHS}
      searchFields={(p) => [
        cleanInvisibleUnicode(p.name ?? ""),
        cleanInvisibleUnicode(p.livingArea?.name ?? ""),
        politicalAreasOf(p).map((a) => a.name).join(" "),
      ]}
      searchPlaceholder="Sök namn eller boendeområde..."
      searchClassName="min-w-0 sm:max-w-lg"
      countLabel="politiker"
      emptyMessage="Inga politiker matchar sökningen eller filtren."
      urlState={URL_STATE}
      toolbar={(table, search) => (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-4">
          {search}
          <div className="flex items-end gap-2">
            <MultiSelectFilter
              table={table}
              columnId="politiskaOmraden"
              label="Kategori"
              icon={Tag}
              placeholder="Välj kategori..."
              emptyText="Inga kategorier hittades."
              options={categories}
              withIcons
              chipsClassName="w-full min-w-64 max-w-md sm:min-w-80"
            />
            <ToggleFilters
              table={table}
              columns={ROLE_FILTERS}
              buttonLabel="Filter"
              clearLabel="Rensa filter"
              contentClassName="min-w-56"
            />
          </div>
        </div>
      )}
    />
  );
}
