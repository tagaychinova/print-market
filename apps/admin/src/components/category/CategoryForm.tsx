"use client";

import { useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  SvgTemplateSection,
  type SvgTemplateItem,
} from "@/components/category/SvgTemplateSection";
import { Popup } from "@/components/Popup";
import {
  CheckIcon,
  CloseIcon,
  MoreIcon,
  PencilIcon,
  TrashIcon,
} from "@/components/icons";

type ColorItem = {
  id: string;
  name: string;
  code: string;
  hex: string;
};

type SizeItem = {
  id: string;
  name: string;
  code: string;
};

const hexPattern = /^[0-9A-Fa-f]{6}$/;
const cyrillicPattern = /[А-Яа-яЁё]/;

function moveItem<T>(items: T[], from: number, to: number) {
  if (from === to || from < 0 || to < 0) {
    return items;
  }

  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

type CategoryFormProps = {
  title: string;
  categoryId?: string;
  initialName?: string;
  initialColors?: ColorItem[];
  initialSizes?: SizeItem[];
  initialTemplates?: SvgTemplateItem[];
};

export function CategoryForm({
  title,
  categoryId,
  initialName = "",
  initialColors = [],
  initialSizes = [],
  initialTemplates = [],
}: CategoryFormProps) {
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [colors, setColors] = useState<ColorItem[]>(initialColors);
  const [sizes, setSizes] = useState<SizeItem[]>(initialSizes);
  const [templates, setTemplates] = useState<SvgTemplateItem[]>(initialTemplates);
  const [colorDraftOpen, setColorDraftOpen] = useState(false);
  const [editingColorId, setEditingColorId] = useState<string | null>(null);
  const [colorName, setColorName] = useState("");
  const [colorCode, setColorCode] = useState("");
  const [colorHex, setColorHex] = useState("");
  const [colorNameError, setColorNameError] = useState("");
  const [colorCodeError, setColorCodeError] = useState("");
  const [colorHexError, setColorHexError] = useState("");
  const [sizeDraftOpen, setSizeDraftOpen] = useState(false);
  const [editingSizeId, setEditingSizeId] = useState<string | null>(null);
  const [sizeName, setSizeName] = useState("");
  const [sizeCode, setSizeCode] = useState("");
  const [sizeNameError, setSizeNameError] = useState("");
  const [sizeCodeError, setSizeCodeError] = useState("");
  const [dragColorIndex, setDragColorIndex] = useState<number | null>(null);
  const [dragSizeIndex, setDragSizeIndex] = useState<number | null>(null);
  const router = useRouter();

  function resetColorDraft() {
    setColorDraftOpen(false);
    setEditingColorId(null);
    setColorName("");
    setColorCode("");
    setColorHex("");
    setColorNameError("");
    setColorCodeError("");
    setColorHexError("");
  }

  function resetSizeDraft() {
    setSizeDraftOpen(false);
    setEditingSizeId(null);
    setSizeName("");
    setSizeCode("");
    setSizeNameError("");
    setSizeCodeError("");
  }

  function startCreateColor() {
    setEditingColorId(null);
    setColorName("");
    setColorCode("");
    setColorHex("");
    setColorNameError("");
    setColorCodeError("");
    setColorHexError("");
    setColorDraftOpen(true);
  }

  function startEditColor(color: ColorItem) {
    setColorDraftOpen(false);
    setEditingColorId(color.id);
    setColorName(color.name);
    setColorCode(color.code);
    setColorHex(color.hex);
    setColorNameError("");
    setColorCodeError("");
    setColorHexError("");
  }

  function deleteColor(id: string) {
    setColors((current) => current.filter((color) => color.id !== id));
  }

  function startCreateSize() {
    setEditingSizeId(null);
    setSizeName("");
    setSizeCode("");
    setSizeNameError("");
    setSizeCodeError("");
    setSizeDraftOpen(true);
  }

  function startEditSize(size: SizeItem) {
    setSizeDraftOpen(false);
    setEditingSizeId(size.id);
    setSizeName(size.name);
    setSizeCode(size.code);
    setSizeNameError("");
    setSizeCodeError("");
  }

  function deleteSize(id: string) {
    setSizes((current) => current.filter((size) => size.id !== id));
  }

  function saveColor() {
    const nextName = colorName.trim();
    const nextCode = colorCode.trim();
    const nextHex = colorHex.trim();
    const nameError = nextName ? "" : "Введите название цвета";
    const codeError = nextCode ? "" : "Введите код цвета";
    const hexError = hexPattern.test(nextHex)
      ? ""
      : "Введите hex-код из 6 символов";

    setColorNameError(nameError);
    setColorCodeError(codeError);
    setColorHexError(hexError);

    if (nameError || codeError || hexError) {
      return;
    }

    if (editingColorId) {
      setColors((current) =>
        current.map((color) =>
          color.id === editingColorId
            ? {
                ...color,
                name: nextName,
                code: nextCode,
                hex: nextHex.toUpperCase(),
              }
            : color,
        ),
      );
    } else {
      setColors((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          name: nextName,
          code: nextCode,
          hex: nextHex.toUpperCase(),
        },
      ]);
    }

    resetColorDraft();
  }

  function saveSize() {
    const nextName = sizeName.trim();
    const nextCode = sizeCode.trim();
    const nameError = nextName ? "" : "Введите название размера";
    const codeError = !nextCode
      ? "Введите код размера"
      : cyrillicPattern.test(nextCode)
        ? "Код не должен содержать русские буквы"
        : "";

    setSizeNameError(nameError);
    setSizeCodeError(codeError);

    if (nameError || codeError) {
      return;
    }

    if (editingSizeId) {
      setSizes((current) =>
        current.map((size) =>
          size.id === editingSizeId
            ? { ...size, name: nextName, code: nextCode }
            : size,
        ),
      );
    } else {
      setSizes((current) => [
        ...current,
        { id: crypto.randomUUID(), name: nextName, code: nextCode },
      ]);
    }

    resetSizeDraft();
  }

  function onColorDrop(index: number, event: DragEvent) {
    event.preventDefault();
    if (dragColorIndex === null) {
      return;
    }

    setColors((current) => moveItem(current, dragColorIndex, index));
    setDragColorIndex(null);
  }

  function onSizeDrop(index: number, event: DragEvent) {
    event.preventDefault();
    if (dragSizeIndex === null) {
      return;
    }

    setSizes((current) => moveItem(current, dragSizeIndex, index));
    setDragSizeIndex(null);
  }

  async function saveCategory(event: FormEvent) {
    event.preventDefault();
    const nextName = name.trim();

    if (!nextName) {
      setNameError("Введите название");
      setSaveError("");
      return;
    }

    if (colorDraftOpen || editingColorId) {
      setSaveError("Сначала сохраните или отмените правку цвета");
      return;
    }

    if (sizeDraftOpen || editingSizeId) {
      setSaveError("Сначала сохраните или отмените правку размера");
      return;
    }

    setNameError("");
    setSaveError("");
    setSaving(true);

    try {
      const response = await fetch(
        categoryId
          ? `/admin/api/categories/${categoryId}`
          : "/admin/api/categories",
        {
          method: categoryId ? "PUT" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nextName,
            colors,
            sizes,
            templates,
          }),
        },
      );

      if (response.status === 409) {
        setSaveError("Категория с таким названием уже есть");
        return;
      }

      if (!response.ok) {
        setSaveError("Не удалось сохранить категорию");
        return;
      }

      router.push("/category");
    } catch {
      setSaveError("Не удалось сохранить категорию");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <Link
        href="/category"
        className="w-fit text-sm text-zinc-600 no-underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        Назад к категориям
      </Link>
      <form className="mt-2 flex flex-col gap-6" onSubmit={saveCategory}>
        <label className="flex w-[50ch] max-w-full flex-col gap-1.5 text-sm font-medium">
          Название
          <input
            type="text"
            name="name"
            size={50}
            maxLength={50}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="admin-field h-11 w-[50ch] max-w-full rounded-xl border border-black/10 px-4 text-sm font-normal outline-none focus-visible:border-zinc-400"
          />
          {nameError ? (
            <span className="text-sm font-normal text-red-500">{nameError}</span>
          ) : null}
        </label>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xl font-bold tracking-tight">Цвет</p>
            <button
              type="button"
              className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold"
              onClick={startCreateColor}
            >
              + Добавить цвет
            </button>
          </div>
          <div className="admin-table-wrap admin-create-table-wrap overflow-visible rounded-2xl border border-black/10 dark:border-white/15">
            <table className="admin-table admin-table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="admin-col-number" />
                <col className="admin-col-name" />
                <col className="admin-col-color-code" />
                <col className="admin-col-code" />
                <col className="admin-col-action" />
              </colgroup>
              <thead>
                <tr>
                  <th className="px-4 py-3 font-semibold">Номер</th>
                  <th className="px-4 py-3 font-semibold">Название</th>
                  <th className="px-4 py-3 font-semibold">Код</th>
                  <th className="px-4 py-3 font-semibold">HEX-код</th>
                  <th className="px-4 py-3 font-semibold">Действие</th>
                </tr>
              </thead>
              <tbody>
                {colors.length === 0 && !colorDraftOpen ? (
                  <tr>
                    <td className="px-4 py-3 text-center" colSpan={5}>
                      Таблица пуста
                    </td>
                  </tr>
                ) : null}
                {colors.map((color, index) => {
                  const editing = editingColorId === color.id;

                  return (
                    <tr
                      key={color.id}
                      draggable={!editing}
                      onDragStart={() => setDragColorIndex(index)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => onColorDrop(index, event)}
                      className={editing ? "" : "cursor-grab"}
                    >
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex flex-col gap-1">
                            <input
                              type="text"
                              size={30}
                              maxLength={30}
                              value={colorName}
                              onChange={(event) => setColorName(event.target.value)}
                              className="admin-field admin-field-30 h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                            />
                            {colorNameError ? (
                              <span className="text-sm text-red-500">{colorNameError}</span>
                            ) : null}
                          </div>
                        ) : (
                          color.name
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex flex-col gap-1">
                            <input
                              type="text"
                              size={12}
                              maxLength={30}
                              value={colorCode}
                              onChange={(event) => setColorCode(event.target.value)}
                              className="admin-field admin-field-color-code h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                            />
                            {colorCodeError ? (
                              <span className="text-sm text-red-500">{colorCodeError}</span>
                            ) : null}
                          </div>
                        ) : (
                          color.code
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex flex-col gap-1">
                            <input
                              type="text"
                              size={6}
                              maxLength={6}
                              value={colorHex}
                              onChange={(event) => setColorHex(event.target.value)}
                              className="admin-field admin-field-hex h-10 max-w-full rounded-xl border px-3 text-sm font-normal uppercase outline-none"
                            />
                            {colorHexError ? (
                              <span className="text-sm text-red-500">{colorHexError}</span>
                            ) : null}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className="admin-chip-swatch h-4 w-4 shrink-0 rounded-full border"
                              style={{ backgroundColor: `#${color.hex}` }}
                              aria-hidden="true"
                            />
                            {color.hex}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Сохранить цвет"
                              className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                              onClick={saveColor}
                            >
                              <CheckIcon />
                            </button>
                            <button
                              type="button"
                              aria-label="Отменить"
                              className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                              onClick={resetColorDraft}
                            >
                              <CloseIcon />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Изменить ${color.name}`}
                              className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                              onClick={() => startEditColor(color)}
                            >
                              <PencilIcon />
                            </button>
                            <Popup
                              label={`Действия ${color.name}`}
                              trigger={<MoreIcon />}
                              triggerClassName="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                className="admin-row-menu-item flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
                                onClick={() => deleteColor(color.id)}
                              >
                                <TrashIcon />
                                Удалить
                              </button>
                            </Popup>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {colorDraftOpen ? (
                  <tr>
                    <td className="px-4 py-3">{colors.length + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          size={30}
                          maxLength={30}
                          value={colorName}
                          onChange={(event) => setColorName(event.target.value)}
                          placeholder="Название"
                          className="admin-field admin-field-30 h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                        />
                        {colorNameError ? (
                          <span className="text-sm text-red-500">{colorNameError}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          size={12}
                          maxLength={30}
                          value={colorCode}
                          onChange={(event) => setColorCode(event.target.value)}
                          placeholder="Код"
                          className="admin-field admin-field-color-code h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                        />
                        {colorCodeError ? (
                          <span className="text-sm text-red-500">{colorCodeError}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          size={6}
                          maxLength={6}
                          value={colorHex}
                          onChange={(event) => setColorHex(event.target.value)}
                          placeholder="HEX-код"
                          className="admin-field admin-field-hex h-10 max-w-full rounded-xl border px-3 text-sm font-normal uppercase outline-none"
                        />
                        {colorHexError ? (
                          <span className="text-sm text-red-500">{colorHexError}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Сохранить цвет"
                          className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                          onClick={saveColor}
                        >
                          <CheckIcon />
                        </button>
                        <button
                          type="button"
                          aria-label="Отменить"
                          className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                          onClick={resetColorDraft}
                        >
                          <CloseIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xl font-bold tracking-tight">Размер</p>
            <button
              type="button"
              className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold"
              onClick={startCreateSize}
            >
              + Добавить размер
            </button>
          </div>
          <div className="admin-table-wrap admin-create-table-wrap overflow-visible rounded-2xl border border-black/10 dark:border-white/15">
            <table className="admin-table admin-table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="admin-col-number" />
                <col className="admin-col-name" />
                <col className="admin-col-color-code" />
                <col className="admin-col-action-wide" />
              </colgroup>
              <thead>
                <tr>
                  <th className="px-4 py-3 font-semibold">Номер</th>
                  <th className="px-4 py-3 font-semibold">Название</th>
                  <th className="px-4 py-3 font-semibold">Код</th>
                  <th className="px-4 py-3 font-semibold">Действие</th>
                </tr>
              </thead>
              <tbody>
                {sizes.length === 0 && !sizeDraftOpen ? (
                  <tr>
                    <td className="px-4 py-3 text-center" colSpan={4}>
                      Таблица пуста
                    </td>
                  </tr>
                ) : null}
                {sizes.map((size, index) => {
                  const editing = editingSizeId === size.id;

                  return (
                    <tr
                      key={size.id}
                      draggable={!editing}
                      onDragStart={() => setDragSizeIndex(index)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => onSizeDrop(index, event)}
                      className={editing ? "" : "cursor-grab"}
                    >
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex flex-col gap-1">
                            <input
                              type="text"
                              size={30}
                              maxLength={30}
                              value={sizeName}
                              onChange={(event) => setSizeName(event.target.value)}
                              className="admin-field admin-field-30 h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                            />
                            {sizeNameError ? (
                              <span className="text-sm text-red-500">{sizeNameError}</span>
                            ) : null}
                          </div>
                        ) : (
                          size.name
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex flex-col gap-1">
                            <input
                              type="text"
                              size={12}
                              maxLength={30}
                              value={sizeCode}
                              onChange={(event) => setSizeCode(event.target.value)}
                              className="admin-field admin-field-color-code h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                            />
                            {sizeCodeError ? (
                              <span className="text-sm text-red-500">{sizeCodeError}</span>
                            ) : null}
                          </div>
                        ) : (
                          size.code
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Сохранить размер"
                              className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                              onClick={saveSize}
                            >
                              <CheckIcon />
                            </button>
                            <button
                              type="button"
                              aria-label="Отменить"
                              className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                              onClick={resetSizeDraft}
                            >
                              <CloseIcon />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Изменить ${size.name}`}
                              className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                              onClick={() => startEditSize(size)}
                            >
                              <PencilIcon />
                            </button>
                            <Popup
                              label={`Действия ${size.name}`}
                              trigger={<MoreIcon />}
                              triggerClassName="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                className="admin-row-menu-item flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
                                onClick={() => deleteSize(size.id)}
                              >
                                <TrashIcon />
                                Удалить
                              </button>
                            </Popup>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {sizeDraftOpen ? (
                  <tr>
                    <td className="px-4 py-3">{sizes.length + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          size={30}
                          maxLength={30}
                          value={sizeName}
                          onChange={(event) => setSizeName(event.target.value)}
                          placeholder="Название"
                          className="admin-field admin-field-30 h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                        />
                        {sizeNameError ? (
                          <span className="text-sm text-red-500">{sizeNameError}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          size={12}
                          maxLength={30}
                          value={sizeCode}
                          onChange={(event) => setSizeCode(event.target.value)}
                          placeholder="Код"
                          className="admin-field admin-field-color-code h-10 max-w-full rounded-xl border px-3 text-sm font-normal outline-none"
                        />
                        {sizeCodeError ? (
                          <span className="text-sm text-red-500">{sizeCodeError}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Сохранить размер"
                          className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                          onClick={saveSize}
                        >
                          <CheckIcon />
                        </button>
                        <button
                          type="button"
                          aria-label="Отменить"
                          className="admin-icon-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                          onClick={resetSizeDraft}
                        >
                          <CloseIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
        <SvgTemplateSection templates={templates} onChange={setTemplates} />
        {saveError ? (
          <p className="text-sm text-red-500">{saveError}</p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border px-5 text-sm font-semibold"
            onClick={() => router.push("/category")}
          >
            Отменить
          </button>
          <button
            type="submit"
            disabled={saving}
            className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full px-5 text-sm font-semibold disabled:cursor-default disabled:opacity-60"
          >
            Сохранить
          </button>
        </div>
      </form>
    </div>
  );
}
