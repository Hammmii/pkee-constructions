"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { type CatalogFilterState, catalogFilterQuery } from "@/lib/catalog-filters";
import { cn } from "@/lib/utils";

export type FilterOptions = {
  categories: { slug: string; name: string }[];
  materials: string[];
  properties: { value: string; label: string }[];
};

const INDOOR_OUTDOOR = [
  { value: "both", label: "Indoor & Outdoor" },
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
] as const;

function clearAllPatch(): Partial<CatalogFilterState> {
  return {
    category: undefined,
    material: undefined,
    indoorOutdoor: undefined,
    backlit: undefined,
    customizable: undefined,
    properties: undefined,
    q: undefined,
  };
}

function CheckboxRow({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <label
      className={cn(
        "rule flex min-h-11 cursor-pointer items-center gap-3 border-t py-2.5 text-sm",
        checked ? "font-medium text-ink" : "text-ink/75 hover:text-ink",
      )}
    >
      <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-sm border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
          checked ? "border-ink bg-ink" : "border-ink/45",
        )}
      >
        {checked && <span className="size-1.5 rounded-full bg-bone" />}
      </span>
      <span className="flex-1">{label}</span>
    </label>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="text-label mb-1 text-ink/70">{title}</legend>
      <div>{children}</div>
    </fieldset>
  );
}

type FilterPanelProps = {
  options: FilterOptions;
  state: CatalogFilterState;
  search: string;
  onSearchChange: (value: string) => void;
  navigate: (patch: Partial<CatalogFilterState>) => void;
};

function ActiveFilters({
  options,
  state,
  navigate,
}: Pick<FilterPanelProps, "options" | "state" | "navigate">) {
  const chips: { key: string; label: string; patch: Partial<CatalogFilterState> }[] = [];
  if (state.category) {
    const cat = options.categories.find((c) => c.slug === state.category);
    chips.push({
      key: "category",
      label: cat?.name ?? state.category,
      patch: { category: undefined },
    });
  }
  if (state.material) {
    chips.push({ key: "material", label: state.material, patch: { material: undefined } });
  }
  if (state.indoorOutdoor) {
    const io = INDOOR_OUTDOOR.find((o) => o.value === state.indoorOutdoor);
    chips.push({
      key: "indoorOutdoor",
      label: io?.label ?? state.indoorOutdoor,
      patch: { indoorOutdoor: undefined },
    });
  }
  if (state.backlit)
    chips.push({ key: "backlit", label: "Backlit", patch: { backlit: undefined } });
  if (state.customizable) {
    chips.push({ key: "customizable", label: "Customizable", patch: { customizable: undefined } });
  }
  for (const prop of state.properties ?? []) {
    const opt = options.properties.find((p) => p.value === prop);
    chips.push({
      key: `prop-${prop}`,
      label: opt?.label ?? prop,
      patch: {
        properties: (state.properties ?? []).filter((p) => p !== prop),
      },
    });
  }
  if (state.q) chips.push({ key: "q", label: `“${state.q}”`, patch: { q: undefined } });

  if (chips.length === 0) return null;
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <span className="text-label text-ink/70">Active filters</span>
        <button
          type="button"
          onClick={() => navigate(clearAllPatch())}
          className="min-h-11 text-sm font-medium text-ink underline underline-offset-4"
        >
          Clear all
        </button>
      </div>
      <ul className="flex flex-wrap gap-2" aria-label="Active filters">
        {chips.map((chip) => (
          <li key={chip.key} className="max-w-full">
            <button
              type="button"
              onClick={() => navigate(chip.patch)}
              className="inline-flex min-h-11 items-center gap-2 rounded-action border border-ink/30 px-3 text-sm text-ink hover:bg-stone/40"
              aria-label={`Remove filter ${chip.label}`}
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{chip.label}</span>
              <span aria-hidden className="shrink-0">
                ×
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterPanel({ options, state, search, onSearchChange, navigate }: FilterPanelProps) {
  const prefix = useId();
  const toggleProperty = (value: string) => {
    const current = state.properties ?? [];
    const next = current.includes(value) ? current.filter((p) => p !== value) : [...current, value];
    navigate({ properties: next.length ? next : undefined });
  };

  return (
    <div className="space-y-8">
      <div>
        <label htmlFor={`${prefix}-search`} className="text-label mb-3 block text-ink/70">
          Search
        </label>
        <input
          id={`${prefix}-search`}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search materials…"
          autoComplete="off"
          className="h-12 w-full border-0 border-b border-stone bg-transparent px-0 text-base text-ink placeholder:text-ink-soft"
        />
      </div>

      <div>
        <label htmlFor={`${prefix}-sort`} className="text-label mb-3 block text-ink/70">
          Sort
        </label>
        <select
          id={`${prefix}-sort`}
          value={state.sort ?? "featured"}
          onChange={(e) => navigate({ sort: e.target.value })}
          className="h-12 w-full cursor-pointer border-0 border-b border-stone bg-transparent px-0 text-sm text-ink "
        >
          <option value="featured">Featured</option>
          <option value="name">Name (A to Z)</option>
        </select>
      </div>

      <ActiveFilters options={options} state={state} navigate={navigate} />

      <Group title="Category">
        {[{ slug: "", name: "All categories" }, ...options.categories].map((cat) => (
          <label key={cat.slug} className="rule relative block cursor-pointer border-t">
            <input
              type="radio"
              name={`${prefix}-category`}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
              checked={(state.category ?? "") === cat.slug}
              onChange={() => navigate({ category: cat.slug || undefined })}
            />
            <span className="pointer-events-none flex min-h-11 items-center justify-between gap-2 px-1 text-sm text-ink/75 peer-checked:font-semibold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
              {cat.name}
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-current"
                hidden={(state.category ?? "") !== cat.slug}
              />
            </span>
          </label>
        ))}
      </Group>

      {options.materials.length > 0 && (
        <Group title="Material">
          {options.materials.map((material) => (
            <CheckboxRow
              key={material}
              label={material}
              checked={state.material === material}
              onToggle={() =>
                navigate({ material: state.material === material ? undefined : material })
              }
            />
          ))}
        </Group>
      )}

      <Group title="Where & features">
        {INDOOR_OUTDOOR.map((opt) => (
          <CheckboxRow
            key={opt.value}
            label={opt.label}
            checked={state.indoorOutdoor === opt.value}
            onToggle={() =>
              navigate({ indoorOutdoor: state.indoorOutdoor === opt.value ? undefined : opt.value })
            }
          />
        ))}
        <CheckboxRow
          label="Backlit"
          checked={Boolean(state.backlit)}
          onToggle={() => navigate({ backlit: state.backlit ? undefined : true })}
        />
        <CheckboxRow
          label="Customizable"
          checked={Boolean(state.customizable)}
          onToggle={() => navigate({ customizable: state.customizable ? undefined : true })}
        />
      </Group>

      {options.properties.length > 0 && (
        <Group title="Properties">
          {options.properties.map((prop) => (
            <CheckboxRow
              key={prop.value}
              label={prop.label}
              checked={(state.properties ?? []).includes(prop.value)}
              onToggle={() => toggleProperty(prop.value)}
            />
          ))}
        </Group>
      )}
    </div>
  );
}

/** Desktop applies as visitors browse. Mobile stages one set of choices. */
export function ProductFilters({
  options,
  state,
}: {
  options: FilterOptions;
  state: CatalogFilterState;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(state.q ?? "");
  const [draft, setDraft] = useState<CatalogFilterState | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useId();

  useEffect(() => {
    setSearch(state.q ?? "");
  }, [state.q]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, []);

  const navigate = (next: CatalogFilterState, replace = false) => {
    const query = catalogFilterQuery(next);
    const target = query ? `/products?${query}` : "/products";
    if (target === window.location.pathname + window.location.search) return;
    startTransition(() => {
      if (replace) router.replace(target, { scroll: false });
      else router.push(target, { scroll: false });
    });
  };

  const updateDesktop = (patch: Partial<CatalogFilterState>) => {
    if (debounce.current) clearTimeout(debounce.current);
    navigate({ ...state, q: search, ...patch });
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => navigate({ ...state, q: value }, true), 300);
  };

  const updateDraft = (patch: Partial<CatalogFilterState>) =>
    setDraft((previous) => (previous ? { ...previous, ...patch } : previous));

  const activeCount =
    [
      state.category,
      state.material,
      state.indoorOutdoor,
      state.backlit,
      state.customizable,
      state.q,
    ].filter(Boolean).length + (state.properties?.length ?? 0);

  return (
    <>
      <div className="hidden lg:block" aria-busy={pending}>
        <FilterPanel
          options={options}
          state={state}
          search={search}
          onSearchChange={updateSearch}
          navigate={updateDesktop}
        />
      </div>
      <div className="lg:hidden">
        <button
          ref={trigger}
          type="button"
          aria-haspopup="dialog"
          className="inline-flex min-h-11 items-center gap-2 rounded-action border border-ink/35 px-5 text-sm font-semibold text-ink"
          onClick={() => {
            setDraft(state);
            dialog.current?.showModal();
          }}
        >
          Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
        <div className="mt-4" aria-busy={pending}>
          <ActiveFilters
            options={options}
            state={state}
            navigate={(patch) => navigate({ ...state, ...patch })}
          />
        </div>
        <dialog
          ref={dialog}
          data-catalog-filters
          data-lenis-prevent
          aria-labelledby={title}
          onClose={() => {
            setDraft(null);
            trigger.current?.focus();
          }}
          className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[min(88dvh,52rem)] w-full max-w-none flex-col overflow-hidden rounded-t-media bg-bone text-ink backdrop:bg-ink/60 open:flex"
        >
          <div className="rule flex shrink-0 items-center justify-between gap-4 border-b px-5 py-3 sm:px-7">
            <h2 id={title} className="text-xl font-semibold">
              Filters
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              aria-label="Close filters"
            >
              Close
            </button>
          </div>
          <form
            method="dialog"
            onSubmit={() => {
              if (draft) navigate(draft);
            }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">
              {draft && (
                <FilterPanel
                  options={options}
                  state={draft}
                  search={draft.q ?? ""}
                  onSearchChange={(q) => updateDraft({ q })}
                  navigate={updateDraft}
                />
              )}
            </div>
            <div className="rule flex shrink-0 border-t px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:px-7">
              <Button type="submit" className="w-full">
                Show results
              </Button>
            </div>
          </form>
        </dialog>
      </div>
    </>
  );
}
