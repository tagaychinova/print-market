"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PencilIcon } from "@/components/icons";

type BlankItem = {
  id: string;
  name: string;
  baseSku: string;
  categoryName: string;
};

export default function InventoryPage() {
  const [blanks, setBlanks] = useState<BlankItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBlanks() {
      try {
        const response = await fetch("/admin/api/blanks", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("load");
        }

        const data = (await response.json()) as { blanks: BlankItem[] };
        if (!cancelled) {
          setBlanks(data.blanks);
        }
      } catch {
        if (!cancelled) {
          setError("Не удалось загрузить болванки");
        }
      }
    }

    void loadBlanks();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Склад болванок</h2>
        <Link
          href="/inventory/create"
          className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white"
        >
          Добавить болванку
        </Link>
      </div>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <div className="admin-table-wrap overflow-x-auto rounded-2xl border border-black/10 dark:border-white/15">
        <table className="admin-table w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 font-semibold">Название</th>
              <th className="px-4 py-3 font-semibold">Базовый артикул</th>
              <th className="px-4 py-3 font-semibold">Категория</th>
              <th className="px-4 py-3 font-semibold">Действие</th>
            </tr>
          </thead>
          <tbody>
            {blanks.length === 0 ? (
              <tr>
                <td className="px-4 py-3 text-center" colSpan={4}>
                  Таблица пуста
                </td>
              </tr>
            ) : (
              blanks.map((blank) => (
                <tr key={blank.id}>
                  <td className="px-4 py-3">{blank.name}</td>
                  <td className="px-4 py-3">{blank.baseSku}</td>
                  <td className="px-4 py-3">{blank.categoryName}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/inventory/edit/${blank.id}`}
                      aria-label={`Изменить ${blank.name}`}
                      className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                    >
                      <PencilIcon />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
