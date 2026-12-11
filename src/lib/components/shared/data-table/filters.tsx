"use client";

import { useRef } from "react";
import type { Table } from "@tanstack/react-table";
import { SlidersHorizontal, X, type LucideIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/lib/components/ui/toggle-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/lib/components/ui/popover";
import { Button } from "@/lib/components/ui/button";
import {
  Combobox,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
  ComboboxValue,
} from "@/lib/components/ui/combobox";
import { CmsIcon } from "@/lib/icons/CmsIcon";
import { cn } from "@/lib/utils";
import type { FilterOption, ToggleFilterColumn } from "./types";

const YES_NO = ["all", "ja", "nej"] as const;
type YesNo = (typeof YES_NO)[number];
const YES_NO_LABELS: Record<YesNo, string> = { all: "Alla", ja: "Ja", nej: "Nej" };

function yesNoValue<T>(table: Table<T>, id: string): YesNo {
  const raw = table.getColumn(id)?.getFilterValue();
  return YES_NO.includes(raw as YesNo) ? (raw as YesNo) : "all";
}

/**
 * A popover of "Alla / Ja / Nej" toggles, one per column, with a count of
 * active filters and a button that clears them.
 */
export function ToggleFilters<T>({
  table,
  columns,
  buttonLabel,
  ariaLabel = buttonLabel,
  clearLabel,
  contentClassName,
}: {
  table: Table<T>;
  columns: ToggleFilterColumn[];
  buttonLabel: string;
  ariaLabel?: string;
  clearLabel: string;
  contentClassName?: string;
}) {
  const activeCount = columns.filter(({ id }) => yesNoValue(table, id) !== "all").length;

  return (
    <div className="flex items-center gap-1.5">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5" aria-label={ariaLabel}>
            <SlidersHorizontal className="size-3.5 text-muted-foreground" aria-hidden />
            {buttonLabel}
            {activeCount > 0 ? (
              <span className="text-muted-foreground">({activeCount})</span>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("w-auto p-3", contentClassName)} align="start">
          <div className="flex flex-col gap-3">
            {columns.map(({ id, label }) => (
              <div key={id} className="flex flex-col items-start gap-1.5" role="group" aria-label={label}>
                <span className="text-muted-foreground text-xs font-medium">{label}</span>
                <ToggleGroup
                  type="single"
                  value={yesNoValue(table, id)}
                  onValueChange={(v) => {
                    if (v) table.getColumn(id)?.setFilterValue(v === "all" ? undefined : v);
                  }}
                  variant="outline"
                  size="sm"
                  className="inline-flex"
                >
                  {YES_NO.map((opt) => (
                    <ToggleGroupItem key={opt} value={opt}>
                      {YES_NO_LABELS[opt]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      {activeCount > 0 && (
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => columns.forEach(({ id }) => table.getColumn(id)?.setFilterValue(undefined))}
          aria-label={clearLabel}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}

function OptionLabel({ name, iconName }: FilterOption) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <CmsIcon name={iconName} className="size-3.5 text-muted-foreground" />
      {name}
    </span>
  );
}

/**
 * A labelled multi-select combobox that filters one column by the chosen
 * names. With `contentClassName`, the list opens anchored to the chips.
 */
export function MultiSelectFilter<T>({
  table,
  columnId,
  label,
  icon: Icon,
  placeholder,
  emptyText,
  options,
  withIcons = false,
  className,
  chipsClassName,
  contentClassName,
}: {
  table: Table<T>;
  columnId: string;
  label: string;
  icon: LucideIcon;
  placeholder: string;
  emptyText: string;
  options: FilterOption[];
  withIcons?: boolean;
  className?: string;
  chipsClassName?: string;
  contentClassName?: string;
}) {
  const chipsRef = useRef<HTMLDivElement>(null);
  const selected = (table.getColumn(columnId)?.getFilterValue() as string[] | undefined) ?? [];

  if (options.length === 0) return null;

  const render = (name: string) =>
    withIcons ? (
      <OptionLabel name={name} iconName={options.find((o) => o.name === name)?.iconName} />
    ) : (
      name
    );

  return (
    <div className={cn("flex flex-col items-start gap-1.5", className)} role="group" aria-label={label}>
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </span>
      <Combobox
        items={options.map((o) => o.name)}
        multiple
        value={selected}
        onValueChange={(value: string[] | null) =>
          table
            .getColumn(columnId)
            ?.setFilterValue(Array.isArray(value) && value.length > 0 ? value : undefined)
        }
      >
        <ComboboxChips ref={chipsRef} className={chipsClassName}>
          <ComboboxValue>
            {selected.map((name) => (
              <ComboboxChip key={name}>{render(name)}</ComboboxChip>
            ))}
          </ComboboxValue>
          <ComboboxChipsInput placeholder={placeholder} />
        </ComboboxChips>
        <ComboboxContent
          anchor={contentClassName ? chipsRef : undefined}
          className={contentClassName}
        >
          <ComboboxEmpty>{emptyText}</ComboboxEmpty>
          <ComboboxList>
            {(name: string) => (
              <ComboboxItem key={name} value={name}>
                {render(name)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
