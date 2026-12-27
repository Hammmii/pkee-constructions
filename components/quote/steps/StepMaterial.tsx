"use client";

import Link from "next/link";
import { useFormContext } from "react-hook-form";
import { SelectField } from "@/components/ui/field/SelectField";
import { TextField } from "@/components/ui/field/TextField";
import { type QuoteFormInput, UNIT_OPTIONS } from "@/lib/validators/quote";
import type { CategoryOption, PreselectedProduct, ProductOption } from "../types";

const UNIT_LABELS: Record<string, string> = {
  sqft: "Sq ft",
  sqm: "Sq m",
  pieces: "Pieces",
};

type StepMaterialProps = {
  products: ProductOption[];
  categories: CategoryOption[];
  preselected: PreselectedProduct | null;
};

/** Step 3 — which material, how much, in which unit. */
export function StepMaterial({ products, categories, preselected }: StepMaterialProps) {
  const {
    register,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<QuoteFormInput>();

  const clearFinishAndColor = () => {
    setValue("material.finish", "", { shouldDirty: true });
    setValue("material.color", "", { shouldDirty: true });
  };

  const productsByCategory = categories
    .map((category) => ({
      category,
      items: products.filter((product) => product.categorySlug === category.slug),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      <SelectField
        id="material.categorySlug"
        defaultValue={preselected?.categorySlug ?? ""}
        label="Product category"
        error={errors.material?.categorySlug?.message}
        {...register("material.categorySlug", {
          onChange: (event) => {
            const current = products.find(
              (product) => product.slug === getValues("material.productSlug"),
            );
            if (current && current.categorySlug !== event.target.value) {
              setValue("material.productSlug", "", { shouldDirty: true });
              clearFinishAndColor();
            }
          },
        })}
      >
        <option value="">Not sure yet</option>
        {categories.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.name}
          </option>
        ))}
      </SelectField>
      <SelectField
        id="material.productSlug"
        defaultValue={preselected?.slug ?? ""}
        label="Product (optional)"
        error={errors.material?.productSlug?.message}
        {...register("material.productSlug", {
          onChange: (event) => {
            const picked = products.find((product) => product.slug === event.target.value);
            if (picked?.categorySlug) {
              setValue("material.categorySlug", picked.categorySlug, { shouldDirty: true });
            }
            clearFinishAndColor();
          },
        })}
      >
        <option value="">Help me choose</option>
        {productsByCategory.map(({ category, items }) => (
          <optgroup key={category.slug} label={category.name}>
            {items.map((product) => (
              <option key={product.slug} value={product.slug}>
                {product.name}
              </option>
            ))}
          </optgroup>
        ))}
      </SelectField>
      {products.length === 0 && (
        <p className="sm:col-span-2 -mt-4 text-sm text-ink-soft">
          You can describe what you need in the project notes or browse our{" "}
          <Link href="/products" className="text-brass-text underline-offset-4 hover:underline">
            catalog
          </Link>
          .
        </p>
      )}
      <TextField
        id="material.finish"
        defaultValue={preselected?.finish ?? ""}
        label="Finish"
        placeholder="e.g. brushed, matte, gloss"
        error={errors.material?.finish?.message}
        {...register("material.finish")}
      />
      <TextField
        id="material.color"
        defaultValue={preselected?.color ?? ""}
        label="Colour"
        error={errors.material?.color?.message}
        {...register("material.color")}
      />
      <TextField
        id="material.quantity"
        label="Approximate quantity"
        type="number"
        min={0}
        step="any"
        inputMode="decimal"
        error={errors.material?.quantity?.message}
        {...register("material.quantity")}
      />
      <fieldset>
        <legend className="text-label text-ink-soft">Unit</legend>
        <div className="mt-3 flex gap-2">
          {UNIT_OPTIONS.map((unit) => (
            <label
              key={unit}
              className="flex min-h-[44px] cursor-pointer items-center rounded-action border border-stone px-4 text-[0.8125rem] uppercase tracking-[0.12em] has-checked:border-brass has-checked:bg-brass/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <input type="radio" value={unit} className="sr-only" {...register("material.unit")} />
              {UNIT_LABELS[unit] ?? unit}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
