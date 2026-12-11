"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type Table as TanstackTable,
  type Updater,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/lib/components/ui/table";
import { Button } from "@/lib/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import { TableSearch } from "./TableSearch";
import type { UrlStateConfig } from "./types";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 10;

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  /** Columns that exist only to be filtered on. */
  hiddenColumns?: string[];
  /** Width classes by column id. */
  columnWidths?: Record<string, string>;
  /** The texts the search box matches against, per row. */
  searchFields: (row: T) => Array<string | null | undefined>;
  searchPlaceholder: string;
  searchClassName?: string;
  /** Lays out the search box and the filters above the table. */
  toolbar: (table: TanstackTable<T>, search: React.ReactNode) => React.ReactNode;
  /** Shown after the row count, e.g. "politiker". */
  countLabel: string;
  emptyMessage: string;
  /** Keep search and filters in the URL. */
  urlState?: UrlStateConfig;
}

function filtersFromParams(params: URLSearchParams, config?: UrlStateConfig): ColumnFiltersState {
  const filters: ColumnFiltersState = [];
  for (const { columnId, param, type } of config?.params ?? []) {
    const value = params.get(param);
    if (type === "yesNo" && (value === "ja" || value === "nej")) {
      filters.push({ id: columnId, value });
    } else if (type === "list" && value) {
      filters.push({ id: columnId, value: value.split(",") });
    }
  }
  return filters;
}

function paramsFromState(
  current: URLSearchParams,
  search: string,
  filters: ColumnFiltersState,
  config: UrlStateConfig,
): URLSearchParams {
  const params = new URLSearchParams();
  const view = current.get("view");
  if (view) params.set("view", view);
  if (search.trim()) params.set("search", search.trim());
  for (const { columnId, param, type } of config.params) {
    const value = filters.find((f) => f.id === columnId)?.value;
    if (type === "yesNo" && (value === "ja" || value === "nej")) {
      params.set(param, value);
    } else if (type === "list" && Array.isArray(value) && value.length > 0) {
      params.set(param, value.join(","));
    }
  }
  return params;
}

/**
 * A searchable, filterable, sortable and paginated table. Each list gives
 * its columns, search fields and toolbar; see the politicians and political
 * issues tables.
 */
export function DataTable<T>({
  data,
  columns,
  hiddenColumns = [],
  columnWidths = {},
  searchFields,
  searchPlaceholder,
  searchClassName,
  toolbar,
  countLabel,
  emptyMessage,
  urlState,
}: DataTableProps<T>) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [globalFilter, setGlobalFilter] = React.useState(() =>
    urlState ? (searchParams.get("search") ?? "") : "",
  );
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(() =>
    filtersFromParams(searchParams, urlState),
  );
  const [sorting, setSorting] = React.useState<SortingState>([]);

  // Update the table at once and the URL after typing pauses.
  const searchParamsRef = React.useRef(searchParams);
  React.useEffect(() => {
    searchParamsRef.current = searchParams;
  }, [searchParams]);
  const pendingUrl = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const updateUrl = React.useCallback(
    (search: string, filters: ColumnFiltersState) => {
      if (!urlState) return;
      if (pendingUrl.current) clearTimeout(pendingUrl.current);
      pendingUrl.current = setTimeout(() => {
        const qs = paramsFromState(searchParamsRef.current, search, filters, urlState).toString();
        router.replace(qs ? `${urlState.path}?${qs}` : urlState.path, { scroll: false });
      }, 300);
    },
    [router, urlState],
  );

  const handleGlobalFilterChange = React.useCallback(
    (value: string) => {
      setGlobalFilter(value);
      updateUrl(value, columnFilters);
    },
    [updateUrl, columnFilters],
  );

  const handleColumnFiltersChange = React.useCallback(
    (updater: Updater<ColumnFiltersState>) => {
      setColumnFilters((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        updateUrl(globalFilter, next);
        return next;
      });
    },
    [updateUrl, globalFilter],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onGlobalFilterChange: handleGlobalFilterChange,
    onColumnFiltersChange: handleColumnFiltersChange,
    onSortingChange: setSorting,
    state: { globalFilter, columnFilters, sorting },
    initialState: {
      pagination: { pageSize: DEFAULT_PAGE_SIZE },
      columnVisibility: Object.fromEntries(hiddenColumns.map((id) => [id, false])),
    },
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const q = String(filterValue ?? "").trim().toLowerCase();
      if (!q) return true;
      return searchFields(row.original).some((text) => (text ?? "").toLowerCase().includes(q));
    },
  });

  const rows = table.getRowModel().rows;
  const pageCount = table.getPageCount();
  const search = (
    <TableSearch
      value={globalFilter}
      onChange={handleGlobalFilterChange}
      placeholder={searchPlaceholder}
      className={searchClassName}
    />
  );

  return (
    <div className="space-y-4">
      {toolbar(table, search)}

      <div className="overflow-hidden rounded-md">
        <Table className="mx-auto w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className={columnWidths[header.column.id]}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={columnWidths[cell.column.id]}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {rows.length > 0 && (
        <div className="flex flex-col gap-4 px-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {table.getFilteredRowModel().rows.length} {countLabel}
            {globalFilter ? " (efter sökning/filter)" : ""}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Visa</span>
              <Select
                value={String(table.getState().pagination.pageSize)}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="size-4" />
                Föregående
              </Button>
              <span className="text-sm text-muted-foreground">
                Sida {table.getState().pagination.pageIndex + 1} av {pageCount || 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Nästa
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
