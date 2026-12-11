"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { HelpCircle, MapPin, Tag } from "lucide-react";
import {
  BadgeList,
  compareSv,
  hasAllSelected,
  IconHeader,
  RowActions,
  SortableHeader,
  yesNoFilter,
} from "@/lib/components/shared/data-table/columns";
import { ROUTE_BASE } from "@/lib/routes";
import type { PoliticalIssueWithAreas } from "./types";

type Row = PoliticalIssueWithAreas;

const issueHref = (issue: Row) =>
  `${ROUTE_BASE.POLITICS_ISSUES}/${issue.slug?.current ?? ""}`.replace(/\/+/g, "/");

const politicalAreaNames = (issue: Row) =>
  (issue.politicalAreas ?? []).map((a) => a.name).filter(Boolean);
const geographicalAreaNames = (issue: Row) =>
  (issue.geographicalAreas ?? []).map((a) => a.name).filter(Boolean);

export const politicalIssuesColumns: ColumnDef<Row>[] = [
  {
    id: "fraga",
    accessorFn: (row) => row.question ?? "",
    header: ({ column }) => (
      <SortableHeader column={column} icon={HelpCircle}>
        Fråga
      </SortableHeader>
    ),
    sortingFn: compareSv,
    cell: ({ row }) => (
      <Link
        href={issueHref(row.original)}
        className="font-medium text-foreground hover:text-primary hover:underline line-clamp-2"
      >
        {row.original.question?.trim() ?? "Fråga saknas"}
      </Link>
    ),
  },
  {
    // Used only for filtering (hidden in the table).
    id: "kernfraga",
    accessorFn: (row) => !!row.featured,
    header: "Kärnfråga",
    enableColumnFilter: true,
    filterFn: yesNoFilter((issue) => !!issue.featured),
  },
  {
    id: "politiskaOmraden",
    accessorFn: (row) => politicalAreaNames(row).join(", "),
    header: () => <IconHeader icon={Tag}>Politiska områden</IconHeader>,
    enableColumnFilter: true,
    filterFn: hasAllSelected(politicalAreaNames),
    cell: ({ row }) => (
      <BadgeList
        items={(row.original.politicalAreas ?? []).map((a) => ({
          key: a._id,
          name: a.name,
          iconName: a.icon?.name,
          withIcon: true,
        }))}
      />
    ),
  },
  {
    id: "geografiskaOmraden",
    accessorFn: (row) => geographicalAreaNames(row).join(", "),
    header: () => <IconHeader icon={MapPin}>Områden</IconHeader>,
    enableColumnFilter: true,
    filterFn: hasAllSelected(geographicalAreaNames),
    cell: ({ row }) => (
      <BadgeList
        className="max-w-[240px]"
        items={(row.original.geographicalAreas ?? []).map((a) => ({ key: a._id, name: a.name }))}
      />
    ),
  },
  {
    id: "actions",
    header: () => <span>Åtg.</span>,
    cell: ({ row }) => (
      <RowActions href={issueHref(row.original)} openLabel="Öppna sakfråga" openIcon={HelpCircle} />
    ),
    enableSorting: false,
    enableHiding: false,
  },
];
