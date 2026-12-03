export type CatalogFilterState = {
  category?: string;
  material?: string;
  indoorOutdoor?: string;
  backlit?: boolean;
  customizable?: boolean;
  properties?: string[];
  q?: string;
  sort?: string;
};

/** Serialize browse state independently of the current results page. */
export function catalogFilterQuery(state: CatalogFilterState): string {
  const params = new URLSearchParams();
  if (state.category) params.set("category", state.category);
  if (state.material) params.set("material", state.material);
  if (state.indoorOutdoor) params.set("indoorOutdoor", state.indoorOutdoor);
  if (state.backlit) params.set("backlit", "1");
  if (state.customizable) params.set("customizable", "1");
  if (state.properties?.length) params.set("properties", state.properties.join(","));
  if (state.q?.trim()) params.set("q", state.q.trim());
  if (state.sort === "name") params.set("sort", state.sort);
  return params.toString();
}
