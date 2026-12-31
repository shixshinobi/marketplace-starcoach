import { useId } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { EmptyChest } from "@/components/EmptyChest/EmptyChest";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { QueryLink } from "@/components/QueryLink/QueryLink";
import { type Filters, filterItems, listUrl } from "@/lib/browse";
import { CATEGORY_CHOICES } from "@/lib/categories";
import { CITIES, type CityId, cityName } from "@/lib/cities";
import { toPersianDigits } from "@/lib/format";
import { type Item, newestFirst } from "@/lib/item";
import styles from "./Browse.module.css";

type BrowseProps = {
  items: readonly Item[];
  filters: Filters;
  onCity: (city: CityId | undefined) => void;
};

/** Names the filters too: another category with as many would otherwise be no news. */
function sayFound(count: number, { category, city }: Filters) {
  const label = CATEGORY_CHOICES.find(({ id }) => id === category)?.label;
  return `${label ? `${label}، ` : ""}${toPersianDigits(count)} ساخته${city ? ` که به ${cityName(city)} می‌رسد` : ""}`;
}

/** The list of ساخته‌ها with its two filters. */
export function Browse({ items, filters, onCity }: BrowseProps) {
  const cities = useId();
  const found = newestFirst(filterItems(items, filters));
  return (
    <div className={styles.browse}>
      <div className={styles.filters}>
        <ul className={styles.categories} aria-label="دسته‌ها">
          {[{ id: undefined, label: "همه" }, ...CATEGORY_CHOICES].map(({ id, label }) => (
            <li key={label}>
              <QueryLink
                href={listUrl({ ...filters, category: id })}
                className={styles.category}
                aria-current={id === filters.category ? "true" : undefined}
              >
                {label}
              </QueryLink>
            </li>
          ))}
        </ul>
        <div className={styles.city}>
          <label htmlFor={cities}>به کدام شهر برسد؟</label>
          <select
            id={cities}
            value={filters.city ?? ""}
            onChange={(event) => onCity((event.target.value || undefined) as CityId | undefined)}
          >
            <option value="">همه‌ی شهرها</option>
            {CITIES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p role="status">{sayFound(found.length, filters)}</p>
      {found.length > 0 ? (
        <ItemGrid items={found} />
      ) : (
        <EmptyChest text="چنین ساخته‌ای هنوز به بازارچه نرسیده است.">
          <ButtonLink href="/items" stays>
            همه‌ی ساخته‌ها
          </ButtonLink>
        </EmptyChest>
      )}
    </div>
  );
}
