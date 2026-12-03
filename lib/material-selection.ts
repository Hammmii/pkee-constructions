type SelectionQuery = {
  finish?: string | string[];
  color?: string | string[];
};

type MaterialOption = { name: string };

type ProductOptions = {
  finishes?: readonly MaterialOption[] | null;
  colors?: readonly MaterialOption[] | null;
};

export type MaterialSelection = {
  finish?: string;
  color?: string;
};

function fromProduct(
  requested: string | string[] | undefined,
  options: readonly MaterialOption[] | null | undefined,
): string | undefined {
  if (typeof requested !== "string" || !requested.trim() || requested.length > 120) return;
  return options?.find(({ name }) => name === requested)?.name;
}

export function resolveMaterialSelection(
  query: SelectionQuery,
  product: ProductOptions | null | undefined,
): MaterialSelection {
  return {
    finish: fromProduct(query.finish, product?.finishes),
    color: fromProduct(query.color, product?.colors),
  };
}
