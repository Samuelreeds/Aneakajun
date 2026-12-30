import type { Locale } from "@/lib/i18n/config";
import { Icon } from "./icons";
import { SuggestInput } from "./suggest-input";

type Option = { value: string; label: string };

/**
 * Search bar: keyword · location · category · Search, joined into one ruled
 * control. A plain GET form to the search page (works without JS).
 */
export function HeroSearch({
  action,
  locations,
  categories,
  labels,
  defaults = {},
  locale,
  typeLabels,
}: {
  action: string;
  locations: Option[];
  categories: Option[];
  labels: {
    keyword: string;
    location: string;
    allLocations: string;
    allCategories: string;
    search: string;
    category: string;
  };
  locale: Locale;
  typeLabels: { person: string; organization: string; article: string };
  defaults?: { q?: string; location?: string; category?: string };
}) {
  return (
    <form
      method="get"
      action={action}
      role="search"
      className="grid gap-px border border-ink bg-ink md:grid-cols-[1.6fr_1fr_1fr_auto]"
    >
      <label className="sr-only" htmlFor="hero-q">
        {labels.keyword}
      </label>
      <SuggestInput
        id="hero-q"
        locale={locale}
        placeholder={labels.keyword}
        typeLabels={typeLabels}
        defaultValue={defaults.q}
        className="h-14 rounded-none border-0 px-5 text-base focus:ring-0"
      />

      <div className="relative bg-white">
        <label className="sr-only" htmlFor="hero-location">
          {labels.location}
        </label>
        <select
          id="hero-location"
          name="location"
          defaultValue={defaults.location ?? ""}
          className="input h-14 appearance-none rounded-none border-0 px-5 pr-10 text-base focus:ring-0"
        >
          <option value="">{labels.allLocations}</option>
          {locations.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
        />
      </div>

      <div className="relative bg-white">
        <label className="sr-only" htmlFor="hero-category">
          {labels.category}
        </label>
        <select
          id="hero-category"
          name="category"
          defaultValue={defaults.category ?? ""}
          className="input h-14 appearance-none rounded-none border-0 px-5 pr-10 text-base focus:ring-0"
        >
          <option value="">{labels.allCategories}</option>
          {categories.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
        />
      </div>

      <button type="submit" className="btn h-14 rounded-none bg-ink px-8 text-[15px] font-semibold text-white transition-colors hover:bg-brand-strong md:px-10">
        {labels.search}
      </button>
    </form>
  );
}
