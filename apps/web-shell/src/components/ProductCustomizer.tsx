"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { safeSvgHtml } from "@/lib/svg-markup";

type CustomizerTemplate = {
  id: string;
  name: string;
  svg: string;
};

function formatPrice(price: string) {
  const value = Number(price);
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function applyPrintImage(markup: string, imageUrl: string | null) {
  const safe = safeSvgHtml(markup);
  if (!safe || !imageUrl || typeof DOMParser === "undefined") {
    return safe;
  }

  const parsed = new DOMParser().parseFromString(safe, "image/svg+xml");
  const svg = parsed.querySelector("svg");
  const bounds = parsed.querySelector("#print-bounds");

  if (
    !svg ||
    !bounds ||
    bounds.tagName.toLowerCase() !== "rect" ||
    parsed.querySelector("parsererror")
  ) {
    return safe;
  }

  parsed.querySelector("[data-print-image]")?.remove();

  const image = parsed.createElementNS(
    svg.namespaceURI ?? "http://www.w3.org/2000/svg",
    "image",
  );
  image.setAttribute("data-print-image", "true");
  image.setAttribute("href", imageUrl);
  image.setAttribute("x", bounds.getAttribute("x") ?? "0");
  image.setAttribute("y", bounds.getAttribute("y") ?? "0");
  image.setAttribute("width", bounds.getAttribute("width") ?? "0");
  image.setAttribute("height", bounds.getAttribute("height") ?? "0");
  image.setAttribute("preserveAspectRatio", "xMidYMid meet");
  bounds.parentNode?.insertBefore(image, bounds);

  return svg.outerHTML;
}

export function ProductCustomizer({
  product,
}: {
  product: {
    id: string;
    name: string;
    price: string;
    templates: CustomizerTemplate[];
  };
}) {
  const { status } = useSession();
  const [activeTemplateId, setActiveTemplateId] = useState(
    product.templates[0]?.id ?? "",
  );
  const [prints, setPrints] = useState<Record<string, string>>({});
  const [ordering, setOrdering] = useState(false);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const activeTemplate =
    product.templates.find((template) => template.id === activeTemplateId) ??
    product.templates[0];
  const preview = useMemo(() => {
    if (!activeTemplate) {
      return "";
    }

    return applyPrintImage(activeTemplate.svg, prints[activeTemplate.id] ?? null);
  }, [activeTemplate, prints]);

  async function onUpload(file: File | undefined) {
    if (!file || !activeTemplate) {
      return;
    }

    const imageUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    setPrints((current) => ({ ...current, [activeTemplate.id]: imageUrl }));
    setOrderMessage(null);
    setOrderError(null);
  }

  async function onOrder() {
    setOrderMessage(null);
    setOrderError(null);

    if (status !== "authenticated") {
      setOrderError("Войдите, чтобы оформить заказ");
      return;
    }

    if (product.templates.length === 0) {
      setOrderError("У этого товара пока нет лекал для печати");
      return;
    }

    setOrdering(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          templates: product.templates.map((template) => ({
            templateId: template.id,
            svg: applyPrintImage(template.svg, prints[template.id] ?? null),
          })),
        }),
      });

      if (response.status === 401) {
        setOrderError("Войдите, чтобы оформить заказ");
        return;
      }

      if (!response.ok) {
        setOrderError("Не удалось создать заказ");
        return;
      }

      setOrderMessage("Заказ создан");
    } catch {
      setOrderError("Не удалось создать заказ");
    } finally {
      setOrdering(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-6 py-8">
        <Link
          href="/"
          className="w-fit text-sm text-zinc-600 no-underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Назад к каталогу
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Конструктор
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {product.name} · {formatPrice(product.price)}
            </p>
          </div>
          <button
            type="button"
            className="h-10 w-fit cursor-pointer rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={ordering}
            onClick={() => {
              void onOrder();
            }}
          >
            {ordering ? "Создаём заказ" : "Заказать"}
          </button>
        </div>
        {orderMessage ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-400">
            {orderMessage}
          </p>
        ) : null}
        {orderError ? (
          <p className="text-sm text-red-700 dark:text-red-400">{orderError}</p>
        ) : null}
        {product.templates.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            У этого товара пока нет лекал для печати
          </p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/15 dark:bg-zinc-900">
              <div className="mb-4 flex min-w-0 flex-nowrap gap-3 overflow-x-auto">
                {product.templates.map((template) => {
                  const active = template.id === activeTemplate?.id;

                  return (
                    <button
                      key={template.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveTemplateId(template.id)}
                      className={`h-10 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-semibold ${
                        active
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                          : "border-black/10 text-zinc-900 dark:border-white/15 dark:text-zinc-50"
                      }`}
                    >
                      {template.name}
                    </button>
                  );
                })}
              </div>
              <div
                className="customizer-preview mx-auto aspect-square w-full max-w-[600px] bg-zinc-50 p-4 dark:bg-black"
                dangerouslySetInnerHTML={{ __html: preview }}
              />
            </section>
            <section className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-5 dark:border-white/15 dark:bg-zinc-900">
              <h3 className="text-lg font-semibold tracking-tight">Принт</h3>
              <label className="inline-flex h-10 w-fit cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white">
                Загрузить изображение
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    void onUpload(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
              {activeTemplate && prints[activeTemplate.id] ? (
                <button
                  type="button"
                  className="h-10 w-fit cursor-pointer rounded-full border border-black/10 px-5 text-sm font-semibold dark:border-white/15"
                  onClick={() =>
                    setPrints((current) => {
                      const next = { ...current };
                      delete next[activeTemplate.id];
                      return next;
                    })
                  }
                >
                  Убрать принт
                </button>
              ) : (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Загрузите картинку, она появится в зоне печати выбранного лекала
                </p>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
