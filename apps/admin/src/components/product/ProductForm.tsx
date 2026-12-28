"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductTemplatePreview } from "@/components/product/ProductTemplatePreview";
import { safeSvgHtml } from "@/lib/sanitize-svg";

export type ProductBlankTemplate = {
  id: string;
  name: string;
  iconSvg: string;
  uploadedSvg: string | null;
};

export type ProductBlankOption = {
  id: string;
  name: string;
  baseSku: string;
  templates: ProductBlankTemplate[];
};

const showcaseStatuses = [
  { value: "draft", label: "Черновик" },
  { value: "published", label: "Опубликовано" },
  { value: "archived", label: "Архив" },
] as const;

const fieldClassName =
  "admin-field h-11 w-full max-w-full rounded-xl border border-black/10 bg-white px-4 text-sm font-normal text-zinc-900 outline-none focus-visible:border-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50";

function blankLabel(blank: ProductBlankOption) {
  return `${blank.name} · ${blank.baseSku}`;
}

function matchesBlank(blank: ProductBlankOption, query: string) {
  const value = query.trim().toLowerCase();
  if (!value) {
    return true;
  }

  return (
    blank.name.toLowerCase().includes(value) ||
    blank.baseSku.toLowerCase().includes(value)
  );
}

function svgsFromBlank(blank: ProductBlankOption) {
  return Object.fromEntries(
    blank.templates
      .filter((template) => template.uploadedSvg)
      .map((template) => [template.id, template.uploadedSvg as string]),
  );
}

function isShowcaseStatus(
  value: string,
): value is (typeof showcaseStatuses)[number]["value"] {
  return showcaseStatuses.some((item) => item.value === value);
}

export function ProductForm({
  title = "Добавить товар",
  submitLabel = "Создать",
  productId,
  blanks,
  initialName = "",
  initialSku = "",
  initialBlankId = "",
  initialPrice = "",
  initialStatus = "draft",
  initialTemplateSvgs = {},
}: {
  title?: string;
  submitLabel?: string;
  productId?: string;
  blanks: ProductBlankOption[];
  initialName?: string;
  initialSku?: string;
  initialBlankId?: string;
  initialPrice?: string;
  initialStatus?: string;
  initialTemplateSvgs?: Record<string, string>;
}) {
  const router = useRouter();
  const blankBoxRef = useRef<HTMLDivElement>(null);
  const initialBlank = blanks.find((blank) => blank.id === initialBlankId);
  const [showcaseName, setShowcaseName] = useState(initialName);
  const [showcaseSku, setShowcaseSku] = useState(initialSku);
  const [blankQuery, setBlankQuery] = useState(
    initialBlank ? blankLabel(initialBlank) : "",
  );
  const [blankId, setBlankId] = useState(initialBlank?.id ?? "");
  const [blankOpen, setBlankOpen] = useState(false);
  const [basePrice, setBasePrice] = useState(initialPrice);
  const [status, setStatus] = useState<(typeof showcaseStatuses)[number]["value"]>(
    isShowcaseStatus(initialStatus) ? initialStatus : "draft",
  );
  const [activeTemplateId, setActiveTemplateId] = useState(
    initialBlank?.templates[0]?.id ?? "",
  );
  const [templateSvgs, setTemplateSvgs] = useState<Record<string, string>>(
    initialTemplateSvgs,
  );
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const suggestions = useMemo(
    () => blanks.filter((blank) => matchesBlank(blank, blankQuery)).slice(0, 15),
    [blankQuery, blanks],
  );
  const selectedBlank = blanks.find((blank) => blank.id === blankId);
  const templates = selectedBlank?.templates ?? [];
  const activeTemplate =
    templates.find((template) => template.id === activeTemplateId) ??
    templates[0];
  const previewSvg = activeTemplate
    ? (templateSvgs[activeTemplate.id] ?? activeTemplate.uploadedSvg)
    : null;

  useEffect(() => {
    if (!blankOpen) {
      return;
    }

    const onPointerDown = (event: MouseEvent) => {
      if (!blankBoxRef.current?.contains(event.target as Node)) {
        setBlankOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [blankOpen]);

  function selectBlank(blank: ProductBlankOption) {
    setBlankId(blank.id);
    setBlankQuery(blankLabel(blank));
    setBlankOpen(false);
    setActiveTemplateId(blank.templates[0]?.id ?? "");
    setTemplateSvgs(svgsFromBlank(blank));
  }

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    const nextName = showcaseName.trim();
    const nextSku = showcaseSku.trim();
    const nextPrice = basePrice.trim();

    if (!nextName || !nextSku || !blankId || !nextPrice) {
      setSaveError("Заполните название, артикул, болванку и цену");
      return;
    }

    if (!/^\d+(\.\d+)?$/.test(nextPrice)) {
      setSaveError("Укажите цену неотрицательным числом");
      return;
    }

    setSaveError("");
    setSaving(true);

    try {
      const response = await fetch(
        productId ? `/admin/api/products/${productId}` : "/admin/api/products",
        {
          method: productId ? "PUT" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nextName,
            sku: nextSku,
            blankId,
            basePrice: nextPrice,
            status,
            templates: Object.entries(templateSvgs).map(([templateId, svg]) => ({
              templateId,
              svg,
            })),
          }),
        },
      );

      if (response.status === 409) {
        setSaveError("Такой артикул витрины уже есть");
        return;
      }

      if (!response.ok) {
        setSaveError("Не удалось сохранить товар");
        return;
      }

      router.push("/products");
      router.refresh();
    } catch {
      setSaveError("Не удалось сохранить товар");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <Link
        href="/products"
        className="w-fit text-sm text-zinc-600 no-underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        Назад к каталогу
      </Link>
      <form
        className="mt-2 flex min-w-0 flex-col gap-4"
        data-product-id={productId}
        onSubmit={saveProduct}
      >
        <div className="grid w-full min-w-0 gap-4 lg:grid-cols-[minmax(16rem,1fr)_minmax(0,642px)]">
          <section className="admin-block flex min-w-0 flex-col gap-4 rounded-2xl border border-black/10 p-5 dark:border-white/15">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Название на витрине
              <input
                type="text"
                name="showcaseName"
                maxLength={50}
                value={showcaseName}
                onChange={(event) => setShowcaseName(event.target.value)}
                className={fieldClassName}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Артикул витрины
              <input
                type="text"
                name="showcaseSku"
                maxLength={50}
                value={showcaseSku}
                onChange={(event) => setShowcaseSku(event.target.value)}
                className={fieldClassName}
              />
            </label>
            <div ref={blankBoxRef} className="relative flex flex-col gap-1.5">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Связанная болванка со склада
                <input
                  type="text"
                  name="blank"
                  autoComplete="off"
                  value={blankQuery}
                  onChange={(event) => {
                    setBlankQuery(event.target.value);
                    setBlankId("");
                    setActiveTemplateId("");
                    setTemplateSvgs({});
                    setBlankOpen(true);
                  }}
                  onFocus={() => setBlankOpen(true)}
                  onClick={() => setBlankOpen(true)}
                  className={fieldClassName}
                />
              </label>
              {blankOpen ? (
                <ul className="admin-row-menu absolute top-full z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-black/10 py-1 shadow-lg dark:border-white/15">
                  {suggestions.length === 0 ? (
                    <li className="px-4 py-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Ничего не найдено
                    </li>
                  ) : (
                    suggestions.map((blank) => (
                      <li key={blank.id}>
                        <button
                          type="button"
                          className={`admin-row-menu-item flex w-full cursor-pointer flex-col items-start px-4 py-2 text-left text-sm ${
                            blank.id === blankId ? "font-semibold" : ""
                          }`}
                          onClick={() => selectBlank(blank)}
                        >
                          <span>{blank.name}</span>
                          <span className="text-zinc-600 dark:text-zinc-400">
                            {blank.baseSku}
                          </span>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              ) : null}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Базовая цена (₽)
                <input
                  type="text"
                  inputMode="decimal"
                  name="basePrice"
                  value={basePrice}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === "" || /^\d*\.?\d*$/.test(value)) {
                      setBasePrice(value);
                    }
                  }}
                  className={fieldClassName}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Статус на витрине
                <select
                  name="status"
                  value={status}
                  onChange={(event) =>
                    setStatus(
                      event.target.value as (typeof showcaseStatuses)[number]["value"],
                    )
                  }
                  className={fieldClassName}
                >
                  {showcaseStatuses.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
          <section className="admin-block flex min-h-28 w-full min-w-0 max-w-full flex-col gap-4 rounded-2xl border border-black/10 p-5 dark:border-white/15">
            <h3 className="text-lg font-semibold tracking-tight">
              Зоны печати и превью лекала
            </h3>
            {!selectedBlank ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Сначала выберите болванку со склада
              </p>
            ) : templates.length === 0 ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                У этой категории нет лекал
              </p>
            ) : (
              <div className="flex min-w-0 flex-col gap-4">
                <div className="flex min-w-0 flex-nowrap gap-3 overflow-x-auto">
                  {templates.map((template) => {
                    const active = template.id === activeTemplate?.id;

                    return (
                      <button
                        key={template.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActiveTemplateId(template.id)}
                        className={`admin-svg-template flex h-20 min-w-[8.5rem] flex-1 cursor-pointer items-center gap-3 rounded-2xl border px-3 text-left ${
                          active
                            ? "border-zinc-900 dark:border-zinc-50"
                            : "border-black/10 dark:border-white/15"
                        }`}
                      >
                        <div
                          className="admin-svg-preview h-14 w-14 shrink-0"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{
                            __html: safeSvgHtml(template.iconSvg),
                          }}
                        />
                        <p className="min-w-0 flex-1 truncate text-sm font-medium">
                          {template.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {previewSvg && activeTemplate ? (
                  <ProductTemplatePreview
                    key={activeTemplate.id}
                    svg={previewSvg}
                    onChange={(svg) =>
                      setTemplateSvgs((current) => ({
                        ...current,
                        [activeTemplate.id]: svg,
                      }))
                    }
                  />
                ) : null}
              </div>
            )}
          </section>
        </div>
        {saveError ? <p className="text-sm text-red-500">{saveError}</p> : null}
        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border border-black/10 px-5 text-sm font-semibold"
            onClick={() => router.push("/products")}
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
    </div>
  );
}
