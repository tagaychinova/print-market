"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { orderStatusLabels, orderStatuses } from "@/lib/order-status";
import { safeOrderSvgHtml } from "@/lib/order-svg";

type OrderTemplate = {
  templateId: string;
  name: string;
  svg: string;
};

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function OrderDetail({
  order,
}: {
  order: {
    id: string;
    name: string;
    status: string;
    createdAt: string;
    userLogin: string;
    templates: OrderTemplate[];
  };
}) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [activeTemplateId, setActiveTemplateId] = useState(
    order.templates[0]?.templateId ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const activeTemplate =
    order.templates.find((template) => template.templateId === activeTemplateId) ??
    order.templates[0];
  const preview = useMemo(
    () => (activeTemplate ? safeOrderSvgHtml(activeTemplate.svg) : ""),
    [activeTemplate],
  );

  async function saveStatus() {
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/admin/api/orders/${order.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        setError("Не удалось сохранить статус");
        return;
      }

      setMessage("Статус сохранён");
      router.refresh();
    } catch {
      setError("Не удалось сохранить статус");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <Link
        href="/orders"
        className="w-fit text-sm text-zinc-600 no-underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        Назад к заказам
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{order.name}</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {order.userLogin} · {formatCreatedAt(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Статус
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setMessage(null);
                setError(null);
              }}
              className="admin-field h-10 rounded-xl border border-black/10 px-3 text-sm dark:border-white/15"
            >
              {orderStatuses.map((value) => (
                <option key={value} value={value}>
                  {orderStatusLabels[value].label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={saving || status === order.status}
            onClick={() => {
              void saveStatus();
            }}
          >
            {saving ? "Сохраняем" : "Сохранить статус"}
          </button>
        </div>
      </div>
      {message ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-400">{message}</p>
      ) : null}
      {error ? (
        <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
      ) : null}
      {order.templates.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          У этого заказа нет сохранённых SVG
        </p>
      ) : (
        <section className="admin-block flex flex-col gap-4 rounded-2xl border border-black/10 p-5 dark:border-white/15">
          <h3 className="text-lg font-semibold tracking-tight">Макеты</h3>
          <div className="flex min-w-0 flex-nowrap gap-3 overflow-x-auto">
            {order.templates.map((template) => {
              const active = template.templateId === activeTemplate?.templateId;

              return (
                <button
                  key={template.templateId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTemplateId(template.templateId)}
                  className={`admin-size-chip h-10 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-semibold ${
                    active ? "admin-size-chip-active" : ""
                  }`}
                >
                  {template.name}
                </button>
              );
            })}
          </div>
          {preview ? (
            <div
              className="admin-svg-preview mx-auto aspect-square w-full max-w-[600px] bg-zinc-50 p-4 dark:bg-black"
              dangerouslySetInnerHTML={{ __html: preview }}
            />
          ) : (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Не удалось показать SVG
            </p>
          )}
        </section>
      )}
    </div>
  );
}
