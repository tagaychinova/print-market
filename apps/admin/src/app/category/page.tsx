"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PencilIcon } from "@/components/icons";

type CategoryItem = {
  id: string;
  name: string;
};

export default function CategoryListPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetch("/admin/api/categories", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("load");
        }

        const data = (await response.json()) as { categories: CategoryItem[] };
        if (!cancelled) {
          setCategories(data.categories);
        }
      } catch {
        if (!cancelled) {
          setError("Не удалось загрузить категории");
        }
      }
    }

    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Категории</h2>
        <Link
          href="/category/create"
          className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white"
        >
          Добавить категории
        </Link>
      </div>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <div className="admin-table-wrap overflow-x-auto rounded-2xl border border-black/10 dark:border-white/15">
        <table className="admin-table w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 font-semibold">Название</th>
              <th className="px-4 py-3 font-semibold">Действие</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td className="px-4 py-3 text-center" colSpan={2}>
                  Таблица пуста
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-3">{category.name}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/category/edit/${category.id}`}
                      aria-label={`Изменить ${category.name}`}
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
