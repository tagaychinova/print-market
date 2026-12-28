"use client";

import { useState, type DragEvent } from "react";
import { SvgTemplateDialog } from "@/components/category/SvgTemplateDialog";
import { Popup } from "@/components/Popup";
import { MoreIcon, PencilIcon, TrashIcon } from "@/components/icons";
import { safeSvgHtml, sanitizeSvg } from "@/lib/sanitize-svg";

export type SvgTemplateItem = {
  id: string;
  name: string;
  svg: string;
};

function moveItem<T>(items: T[], from: number, to: number) {
  if (from === to || from < 0 || to < 0) {
    return items;
  }

  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function SvgTemplateSection({
  templates,
  onChange,
}: {
  templates: SvgTemplateItem[];
  onChange: (templates: SvgTemplateItem[]) => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const editingTemplate = templates.find((template) => template.id === editingId);

  async function saveTemplate(template: { name: string; file: File | null }) {
    if (editingTemplate) {
      const svg = template.file
        ? sanitizeSvg(await template.file.text())
        : editingTemplate.svg;

      if (!svg) {
        return false;
      }

      onChange(
        templates.map((item) =>
          item.id === editingTemplate.id
            ? { ...item, name: template.name, svg }
            : item,
        ),
      );
    } else {
      if (!template.file) {
        return false;
      }

      const svg = sanitizeSvg(await template.file.text());
      if (!svg) {
        return false;
      }

      onChange([
        ...templates,
        {
          id: crypto.randomUUID(),
          name: template.name,
          svg,
        },
      ]);
    }

    setDialogOpen(false);
    setEditingId(null);
    return true;
  }

  function onDrop(index: number, event: DragEvent) {
    event.preventDefault();
    if (dragIndex === null) {
      return;
    }

    onChange(moveItem(templates, dragIndex, index));
    setDragIndex(null);
  }

  return (
    <div className="mt-8 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xl font-bold tracking-tight">
          SVG-лекала для конструктора
        </p>
        <button
          type="button"
          className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold"
          onClick={() => {
            setEditingId(null);
            setDialogOpen(true);
          }}
        >
          + Добавить лекало
        </button>
      </div>
      {templates.map((template, index) => (
        <div
          key={template.id}
          draggable
          onDragStart={() => setDragIndex(index)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => onDrop(index, event)}
          className="admin-svg-template flex h-20 w-[300px] max-w-full cursor-grab items-center gap-3 rounded-2xl border border-black/10 px-3 dark:border-white/15"
        >
          <div
            className="admin-svg-preview h-14 w-14 shrink-0"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: safeSvgHtml(template.svg) }}
          />
          <p className="min-w-0 flex-1 truncate text-sm font-medium">
            {template.name}
          </p>
          <button
            type="button"
            aria-label={`Изменить ${template.name}`}
            className="admin-icon-action inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
            onClick={() => {
              setEditingId(template.id);
              setDialogOpen(true);
            }}
          >
            <PencilIcon />
          </button>
          <Popup
            label={`Действия ${template.name}`}
            trigger={<MoreIcon />}
            triggerClassName="admin-icon-action inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
          >
            <button
              type="button"
              role="menuitem"
              className="admin-row-menu-item flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
              onClick={() =>
                onChange(templates.filter((item) => item.id !== template.id))
              }
            >
              <TrashIcon />
              Удалить
            </button>
          </Popup>
        </div>
      ))}
      {dialogOpen ? (
        <SvgTemplateDialog
          title={editingTemplate ? "Редактирование лекала" : "SVG-лекало"}
          submitLabel={editingTemplate ? "Сохранить" : "Добавить"}
          initialName={editingTemplate?.name}
          initialSvgMarkup={
            editingTemplate ? sanitizeSvg(editingTemplate.svg) : ""
          }
          requireFile={!editingTemplate}
          onSave={saveTemplate}
          onClose={() => {
            setDialogOpen(false);
            setEditingId(null);
          }}
        />
      ) : null}
    </div>
  );
}
