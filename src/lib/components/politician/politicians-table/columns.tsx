"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Mail, MapPin, Phone, Tag, User } from "lucide-react";
import { SanityImage } from "@/lib/components/shared/SanityImage";
import { DropdownMenuItem } from "@/lib/components/ui/dropdown-menu";
import {
  BadgeList,
  BooleanCell,
  compareSv,
  hasAllSelected,
  IconHeader,
  RowActions,
  SortableHeader,
  yesNoFilter,
} from "@/lib/components/shared/data-table/columns";
import { ROUTE_BASE } from "@/lib/routes";
import { cleanInvisibleUnicode, type PoliticianWithNamnd } from "@/lib/politicians";

type Row = PoliticianWithNamnd;

const profileHref = (p: Row) => `${ROUTE_BASE.POLITICIANS}/${p.slug?.current ?? ""}`.replace(/\/+/g, "/");

/** The politician's political areas, names cleaned. */
export function politicalAreasOf(p: Row): Array<{ name: string; iconName?: string | null }> {
  return (p.politicalAreas ?? []).flatMap((a) => {
    const name = a.politicalArea?.name && cleanInvisibleUnicode(a.politicalArea.name);
    return name ? [{ name, iconName: a.politicalArea?.icon?.name }] : [];
  });
}

const isKommunalrad = (p: Row) => p.kommunalrad?.active === true;
const isPartyBoard = (p: Row) => p.partyBoard?.active === true;
const isKommunfullmaktige = (p: Row) => p.kommunfullmaktige?.active === true;
const isGroupLeader = (p: Row) => (p.namndPositions ?? []).some((n) => n.isLeader === true);

/** A yes/no column used only for filtering (hidden in the table). */
function roleColumn(id: string, header: string, get: (p: Row) => boolean): ColumnDef<Row> {
  return {
    id,
    accessorFn: get,
    header,
    cell: ({ row }) => <BooleanCell value={get(row.original)} />,
    enableColumnFilter: true,
    filterFn: yesNoFilter(get),
  };
}

export const politiciansColumns: ColumnDef<Row>[] = [
  {
    id: "namn",
    accessorFn: (row) => cleanInvisibleUnicode(row.name ?? ""),
    header: ({ column }) => (
      <SortableHeader column={column} icon={User}>
        Namn
      </SortableHeader>
    ),
    sortingFn: compareSv,
    cell: ({ row }) => {
      const p = row.original;
      return (
        <Link
          href={profileHref(p)}
          className="flex items-center gap-3 font-medium text-foreground hover:text-primary hover:underline"
        >
          <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-muted">
            {p.image ? (
              <SanityImage image={p.image} fill className="object-cover" sizes="40px" />
            ) : (
              <span className="flex size-full items-center justify-center text-xs text-muted-foreground" />
            )}
          </span>
          {cleanInvisibleUnicode(p.name?.trim() ?? "Namn saknas")}
        </Link>
      );
    },
  },
  roleColumn("kommunalrad", "Kommunalråd", isKommunalrad),
  roleColumn("partistyrelse", "Partistyrelse", isPartyBoard),
  roleColumn("kommunfullmaktige", "Kommunfullmäktige", isKommunfullmaktige),
  roleColumn("namndLedare", "Gruppledare", isGroupLeader),
  {
    id: "boendeomrade",
    accessorFn: (row) => cleanInvisibleUnicode(row.livingArea?.name ?? ""),
    header: ({ column }) => (
      <SortableHeader column={column} icon={MapPin}>
        Boendeområde
      </SortableHeader>
    ),
    sortingFn: compareSv,
    cell: ({ row }) => {
      const name = row.original.livingArea?.name;
      return <span className="text-muted-foreground">{name ? cleanInvisibleUnicode(name) : "–"}</span>;
    },
  },
  {
    id: "politiskaOmraden",
    accessorFn: (row) => politicalAreasOf(row).map((a) => a.name).join(", "),
    header: () => <IconHeader icon={Tag}>Politiska områden</IconHeader>,
    enableColumnFilter: true,
    filterFn: hasAllSelected((p) => politicalAreasOf(p).map((a) => a.name)),
    cell: ({ row }) => (
      <BadgeList
        className="max-w-[320px]"
        items={politicalAreasOf(row.original).map((a) => ({ key: a.name, ...a, withIcon: true }))}
      />
    ),
  },
  {
    id: "actions",
    header: () => <span>Åtg.</span>,
    cell: ({ row }) => {
      const p = row.original;
      const email = p.email?.trim();
      const phone = p.phone?.trim();
      return (
        <RowActions href={profileHref(p)} openLabel="Öppna profil" openIcon={User}>
          {email && (
            <DropdownMenuItem asChild>
              <a href={`mailto:${email}`} className="flex items-center gap-2">
                <Mail className="size-4" />
                Skicka e-post
              </a>
            </DropdownMenuItem>
          )}
          {phone && (
            <DropdownMenuItem asChild>
              <a href={`tel:${phone.replace(/\D/g, "")}`} className="flex items-center gap-2">
                <Phone className="size-4" />
                Ring
              </a>
            </DropdownMenuItem>
          )}
        </RowActions>
      );
    },
    enableSorting: false,
    enableHiding: false,
  },
];
