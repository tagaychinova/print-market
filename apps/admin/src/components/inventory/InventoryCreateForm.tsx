"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ColorPickerDialog,
  type InventoryColor,
} from "@/components/inventory/ColorPickerDialog";
import {
  InventoryTemplateUploads,
  type InventoryTemplate,
} from "@/components/inventory/InventoryTemplateUploads";

export type InventorySize = {
  id: string;
  name: string;
  code: string;
};

export type InventoryCategory = {
  id: string;
  name: string;
  colors: InventoryColor[];
  sizes: InventorySize[];
  templates: InventoryTemplate[];
};

type SkuRowValues = {
  id?: string;
  initialStock: string;
  threshold: string;
  weight: string;
};

const completeNumberPattern = /^\d+(\.\d+)?$/;

const nonNegativeNumberPattern = /^\d*\.?\d*$/;

function skuRowKey(colorId: string, sizeId: string) {
  return `${colorId}:${sizeId}`;
}

type InitialSku = {
  id: string;
  colorId: string;
  sizeId: string;
  initialStock: string;
  threshold: string;
  weight: string;
};

export function InventoryCreateForm({
  categories,
  blankId,
  title = "Добавить болванку",
  submitLabel = "Создать",
  initialName = "",
  initialBaseSku = "",
  initialCategoryId = "",
  initialComposition = "",
  initialColorIds = [],
  initialSizeIds = [],
  initialSkus = [],
  initialUploads = {},
}: {
  categories: InventoryCategory[];
  blankId?: string;
  title?: string;
  submitLabel?: string;
  initialName?: string;
  initialBaseSku?: string;
  initialCategoryId?: string;
  initialComposition?: string;
  initialColorIds?: string[];
  initialSizeIds?: string[];
  initialSkus?: InitialSku[];
  initialUploads?: Record<string, string>;
}) {
  const router = useRouter();
  const [modelName, setModelName] = useState(initialName);
  const [baseSku, setBaseSku] = useState(initialBaseSku);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [composition, setComposition] = useState(initialComposition);
  const [selectedColorIds, setSelectedColorIds] = useState<string[]>(initialColorIds);
  const [colorDialogOpen, setColorDialogOpen] = useState(false);
  const [activeSizeIds, setActiveSizeIds] = useState<string[]>(initialSizeIds);
  const [skuValues, setSkuValues] = useState<Record<string, SkuRowValues>>(() =>
    Object.fromEntries(
      initialSkus.map((item) => [
        skuRowKey(item.colorId, item.sizeId),
        {
          id: item.id,
          initialStock: item.initialStock,
          threshold: item.threshold,
          weight: item.weight,
        },
      ]),
    ),
  );
  const [templateUploads, setTemplateUploads] = useState<Record<string, string>>(
    initialUploads,
  );
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const selectedCategory = categories.find((item) => item.id === categoryId);
  const colors = selectedCategory?.colors ?? [];
  const sizes = selectedCategory?.sizes ?? [];
  const templates = selectedCategory?.templates ?? [];
  const selectedColors = colors.filter((color) =>
    selectedColorIds.includes(color.id),
  );
  const selectedSizes = sizes.filter((size) => activeSizeIds.includes(size.id));
  const skuRows = selectedColors.flatMap((color) =>
    selectedSizes.map((size) => ({
      key: skuRowKey(color.id, size.id),
      sku: `${baseSku.trim()}-${color.code}-${size.code}`,
      variant: `${color.name} / ${size.name}`,
    })),
  );

  function changeCategory(nextCategoryId: string) {
    setCategoryId(nextCategoryId);
    setSelectedColorIds([]);
    setColorDialogOpen(false);
    setActiveSizeIds([]);
    setSkuValues({});
    setTemplateUploads({});
  }

  function toggleSize(sizeId: string) {
    setActiveSizeIds((current) =>
      current.includes(sizeId)
        ? current.filter((item) => item !== sizeId)
        : [...current, sizeId],
    );
  }

  function updateSkuValue(
    key: string,
    field: keyof SkuRowValues,
    value: string,
  ) {
    if (value !== "" && !nonNegativeNumberPattern.test(value)) {
      return;
    }

    setSkuValues((current) => ({
      ...current,
      [key]: {
        id: current[key]?.id,
        initialStock: current[key]?.initialStock ?? "",
        threshold: current[key]?.threshold ?? "",
        weight: current[key]?.weight ?? "",
        [field]: value,
      },
    }));
  }

  function skuFieldValue(key: string, field: "initialStock" | "threshold" | "weight") {
    return skuValues[key]?.[field] ?? "";
  }

  async function saveBlank(event: FormEvent) {
    event.preventDefault();
    const nextName = modelName.trim();
    const nextBaseSku = baseSku.trim();

    if (!nextName || !nextBaseSku || !categoryId) {
      setSaveError("Заполните название, базовый артикул и категорию");
      return;
    }

    if (skuRows.length === 0) {
      setSaveError("Выберите хотя бы один цвет и размер");
      return;
    }

    const skus = skuRows.map((row) => {
      const [colorId, sizeId] = row.key.split(":");
      const values = skuValues[row.key];
      return {
        id: values?.id ?? crypto.randomUUID(),
        colorId,
        sizeId,
        sku: row.sku,
        initialStock: values?.initialStock ?? "",
        threshold: values?.threshold ?? "",
        weight: values?.weight ?? "",
      };
    });

    if (
      skus.some(
        (item) =>
          !completeNumberPattern.test(item.initialStock) ||
          !completeNumberPattern.test(item.threshold) ||
          !completeNumberPattern.test(item.weight),
      )
    ) {
      setSaveError("Заполните остаток, порог и вес неотрицательными числами");
      return;
    }

    setSaveError("");
    setSaving(true);

    try {
      const response = await fetch(
        blankId ? `/admin/api/blanks/${blankId}` : "/admin/api/blanks",
        {
          method: blankId ? "PUT" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nextName,
            baseSku: nextBaseSku,
            categoryId,
            composition: composition.trim(),
            skus,
            templates: Object.entries(templateUploads).map(([templateId, svg]) => ({
              templateId,
              svg,
            })),
          }),
        },
      );

      if (response.status === 409) {
        setSaveError("Такой базовый артикул или SKU уже есть");
        return;
      }

      if (!response.ok) {
        setSaveError("Не удалось сохранить болванку");
        return;
      }

      router.push("/inventory");
    } catch {
      setSaveError("Не удалось сохранить болванку");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <Link
        href="/inventory"
        className="w-fit text-sm text-zinc-600 no-underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        Назад к складу
      </Link>
      <form
        className="mt-2 flex flex-col gap-4"
        onSubmit={saveBlank}
      >
        <section className="admin-block flex flex-col gap-4 rounded-2xl border border-black/10 p-5 dark:border-white/15">
          <h3 className="text-lg font-semibold tracking-tight">1. Базовая модель</h3>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-4">
              <label className="flex w-[50ch] max-w-full flex-col gap-1.5 text-sm font-medium">
                Название модели
                <input
                  type="text"
                  name="modelName"
                  size={50}
                  maxLength={50}
                  value={modelName}
                  onChange={(event) => setModelName(event.target.value)}
                  className="admin-field h-11 w-[50ch] max-w-full rounded-xl border border-black/10 bg-white px-4 text-sm font-normal text-zinc-900 outline-none focus-visible:border-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </label>
              <label className="flex w-[50ch] max-w-full flex-col gap-1.5 text-sm font-medium">
                Базовый артикул
                <input
                  type="text"
                  name="baseSku"
                  size={50}
                  maxLength={50}
                  value={baseSku}
                  onChange={(event) => setBaseSku(event.target.value)}
                  className="admin-field h-11 w-[50ch] max-w-full rounded-xl border border-black/10 bg-white px-4 text-sm font-normal text-zinc-900 outline-none focus-visible:border-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="flex w-[50ch] max-w-full flex-col gap-1.5 text-sm font-medium">
                Категория
                <select
                  name="category"
                  value={categoryId}
                  onChange={(event) => changeCategory(event.target.value)}
                  className="admin-field h-11 w-[50ch] max-w-full rounded-xl border border-black/10 bg-white px-4 text-sm font-normal text-zinc-900 outline-none focus-visible:border-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50"
                >
                  <option value="" disabled>
                    Выберите категорию
                  </option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex w-[50ch] max-w-full flex-col gap-1.5 text-sm font-medium">
                Состав/Плотность
                <input
                  type="text"
                  name="composition"
                  size={50}
                  maxLength={50}
                  value={composition}
                  onChange={(event) => setComposition(event.target.value)}
                  className="admin-field h-11 w-[50ch] max-w-full rounded-xl border border-black/10 bg-white px-4 text-sm font-normal text-zinc-900 outline-none focus-visible:border-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </label>
            </div>
          </div>
        </section>
        <section className="admin-block flex min-h-28 flex-col gap-4 rounded-2xl border border-black/10 p-5 dark:border-white/15">
          <h3 className="text-lg font-semibold tracking-tight">
            2. Генератор вариантов (Матрица SKU)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium">Цвета: </p>
            {selectedCategory ? (
              <>
                {selectedColors.map((color) => (
                  <span
                    key={color.id}
                    className="admin-chip inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold"
                  >
                    <span
                      className="admin-chip-swatch h-4 w-4 shrink-0 rounded-full border"
                      style={{ backgroundColor: `#${color.hex}` }}
                      aria-hidden="true"
                    />
                    {color.name}
                  </span>
                ))}
                <button
                  type="button"
                  className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border border-black/10 px-4 text-sm font-semibold"
                  onClick={() => setColorDialogOpen(true)}
                >
                  + Добавить цвет
                </button>
              </>
            ) : (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Сначала выберите категорию
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium">Размеры: </p>
            {selectedCategory ? (
              sizes.length > 0 ? (
                sizes.map((size) => {
                  const active = activeSizeIds.includes(size.id);

                  return (
                    <button
                      key={size.id}
                      type="button"
                      aria-pressed={active}
                      className={`admin-size-chip inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold ${
                        active ? "admin-size-chip-active" : ""
                      }`}
                      onClick={() => toggleSize(size.id)}
                    >
                      {size.name}
                    </button>
                  );
                })
              ) : (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  У этой категории нет размеров
                </p>
              )
            ) : (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Сначала выберите категорию
              </p>
            )}
          </div>
          <div className="admin-table-wrap admin-sku-table overflow-x-auto rounded-2xl border border-black/10 dark:border-white/15">
            <table className="admin-table w-full border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Артикул SKU</th>
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Варианты</th>
                  <th className="px-4 py-3 font-semibold">Начальный остаток</th>
                  <th className="px-4 py-3 font-semibold">Крит. порог</th>
                  <th className="px-4 py-3 font-semibold">Вес (г)</th>
                </tr>
              </thead>
              <tbody>
                {skuRows.length === 0 ? (
                  <tr>
                    <td className="px-4 py-3 text-center" colSpan={5}>
                      Таблица пуста
                    </td>
                  </tr>
                ) : (
                  skuRows.map((row) => (
                    <tr key={row.key}>
                      <td className="whitespace-nowrap px-4 py-3">{row.sku}</td>
                      <td className="whitespace-nowrap px-4 py-3">{row.variant}</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          name={`initial-stock-${row.key}`}
                          value={skuFieldValue(row.key, "initialStock")}
                          onChange={(event) =>
                            updateSkuValue(
                              row.key,
                              "initialStock",
                              event.target.value,
                            )
                          }
                          className="admin-field h-10 rounded-xl border border-black/10 px-3 text-sm font-normal outline-none"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          name={`threshold-${row.key}`}
                          value={skuFieldValue(row.key, "threshold")}
                          onChange={(event) =>
                            updateSkuValue(
                              row.key,
                              "threshold",
                              event.target.value,
                            )
                          }
                          className="admin-field h-10 rounded-xl border border-black/10 px-3 text-sm font-normal outline-none"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          name={`weight-${row.key}`}
                          value={skuFieldValue(row.key, "weight")}
                          onChange={(event) =>
                            updateSkuValue(row.key, "weight", event.target.value)
                          }
                          className="admin-field h-10 rounded-xl border border-black/10 px-3 text-sm font-normal outline-none"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="admin-block flex min-h-28 flex-col gap-4 rounded-2xl border border-black/10 p-5 dark:border-white/15">
          <h3 className="text-lg font-semibold tracking-tight">
            3. SVG-лекала для конструктора
          </h3>
          {selectedCategory ? (
            <InventoryTemplateUploads
              templates={templates}
              uploads={templateUploads}
              onUpload={(templateId, svg) =>
                setTemplateUploads((current) => ({
                  ...current,
                  [templateId]: svg,
                }))
              }
              onRemove={(templateId) =>
                setTemplateUploads((current) => {
                  const next = { ...current };
                  delete next[templateId];
                  return next;
                })
              }
            />
          ) : (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Сначала выберите категорию
            </p>
          )}
        </section>
        {saveError ? <p className="text-sm text-red-500">{saveError}</p> : null}
        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border border-black/10 px-5 text-sm font-semibold"
            onClick={() => router.push("/inventory")}
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={saving}
            className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white disabled:cursor-default disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </div>
      </form>
      {colorDialogOpen && selectedCategory ? (
        <ColorPickerDialog
          colors={colors}
          selectedIds={selectedColorIds}
          onApply={(ids) => {
            setSelectedColorIds(ids);
            setColorDialogOpen(false);
          }}
          onClose={() => setColorDialogOpen(false)}
        />
      ) : null}
    </div>
  );
}
