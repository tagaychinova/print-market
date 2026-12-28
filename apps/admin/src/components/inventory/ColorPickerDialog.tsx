"use client";

import { useEffect, useState } from "react";

export type InventoryColor = {
  id: string;
  name: string;
  code: string;
  hex: string;
};

export function ColorPickerDialog({
  colors,
  selectedIds,
  onApply,
  onClose,
}: {
  colors: InventoryColor[];
  selectedIds: string[];
  onApply: (ids: string[]) => void;
  onClose: () => void;
}) {
  const [draftIds, setDraftIds] = useState(selectedIds);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function toggleColor(id: string) {
    setDraftIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        className="admin-dialog-overlay absolute inset-0 cursor-pointer"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-color-dialog-title"
        className="admin-dialog relative z-10 flex w-full max-w-md flex-col gap-4 rounded-2xl border border-black/10 p-5 shadow-lg dark:border-white/15"
      >
        <h3
          id="inventory-color-dialog-title"
          className="text-lg font-semibold tracking-tight"
        >
          Цвета
        </h3>
        {colors.length > 0 ? (
          <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto">
            {colors.map((color) => {
              const checked = draftIds.includes(color.id);

              return (
                <li key={color.id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleColor(color.id)}
                      className="h-4 w-4"
                    />
                    <span
                      className="admin-chip-swatch h-4 w-4 shrink-0 rounded-full border"
                      style={{ backgroundColor: `#${color.hex}` }}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{color.name}</span>
                    <span>{color.code}</span>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      #{color.hex}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            У этой категории нет цветов
          </p>
        )}
        <div className="flex justify-end">
          <button
            type="button"
            className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white"
            onClick={() => onApply(draftIds)}
          >
            Применить
          </button>
        </div>
      </div>
    </div>
  );
}
