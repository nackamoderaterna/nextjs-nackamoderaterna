/** An option in a multi-select filter, optionally with a CMS icon. */
export type FilterOption = { name: string; iconName?: string | null };

/** A column filtered with "Alla / Ja / Nej" in a ToggleFilters popover. */
export type ToggleFilterColumn = { id: string; label: string };

/**
 * Keeps a table's search and column filters in the URL. "search" holds the
 * search text; "view" is left as it is.
 */
export type UrlStateConfig = {
  path: string;
  params: Array<{
    columnId: string;
    param: string;
    /** "yesNo": "ja" or "nej". "list": comma-separated values. */
    type: "yesNo" | "list";
  }>;
};
