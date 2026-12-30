"use client";

import { useSearchParams } from "next/navigation";
import { listUrl, readFilters } from "@/lib/browse";
import type { Item } from "@/lib/item";
import { Browse } from "./Browse";

/** The list, with its filters kept in the address. */
export function BrowseFromAddress({ items }: { items: readonly Item[] }) {
  const filters = readFilters(useSearchParams());
  return (
    <Browse
      items={items}
      filters={filters}
      onCity={(city) => window.history.pushState(null, "", listUrl({ ...filters, city }))}
    />
  );
}
