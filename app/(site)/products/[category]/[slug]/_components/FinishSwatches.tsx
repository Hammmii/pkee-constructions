export type Swatch = {
  name: string;
  hex?: string | null;
};

export function FinishSwatches({
  title,
  name,
  swatches,
}: {
  title: string;
  name: string;
  swatches: Swatch[];
}) {
  if (swatches.length === 0) return null;

  const uniqueSwatches = [...new Map(swatches.map((swatch) => [swatch.name, swatch])).values()];
  const options = [
    { name: "No preference", value: "", hex: null },
    ...uniqueSwatches.map((swatch) => ({ ...swatch, value: swatch.name })),
  ];

  return (
    <fieldset className="min-w-0">
      <legend className="text-label text-ink/75">{title}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(({ name: label, value, hex }) => (
          <label className="cursor-pointer" key={value}>
            <input
              type="radio"
              className="peer sr-only"
              name={name}
              value={value}
              defaultChecked={value === ""}
            />
            <span className="inline-flex min-h-11 items-center gap-2 rounded-action border border-ink/25 px-4 py-1.5 text-sm text-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bone peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {hex && (
                <span
                  aria-hidden
                  className="size-4 shrink-0 rounded-full border border-current/30"
                  style={{ backgroundColor: hex }}
                />
              )}
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
