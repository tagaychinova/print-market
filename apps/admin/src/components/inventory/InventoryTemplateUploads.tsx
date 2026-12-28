"use client";

import { useRef, useState } from "react";
import { Popup } from "@/components/Popup";
import { MoreIcon, TrashIcon, UploadIcon } from "@/components/icons";
import { safeSvgHtml, sanitizeSvg } from "@/lib/sanitize-svg";

export type InventoryTemplate = {
  id: string;
  name: string;
  svg: string;
};

function isSvgFile(file: File) {
  return (
    file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")
  );
}

export function InventoryTemplateUploads({
  templates,
  uploads,
  onUpload,
  onRemove,
}: {
  templates: InventoryTemplate[];
  uploads: Record<string, string>;
  onUpload: (templateId: string, svg: string) => void;
  onRemove: (templateId: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const activeTemplateIdRef = useRef("");
  const [error, setError] = useState("");

  async function takeFile(file: File | undefined) {
    const templateId = activeTemplateIdRef.current;
    if (!file || !templateId) {
      return;
    }

    if (!isSvgFile(file)) {
      setError("Нужен файл SVG");
      return;
    }

    const svg = sanitizeSvg(await file.text());
    if (!svg) {
      setError("Не удалось прочитать SVG-файл");
      return;
    }

    setError("");
    onUpload(templateId, svg);
  }

  if (templates.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        У этой категории нет лекал
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept=".svg,image/svg+xml"
        className="hidden"
        onChange={(event) => {
          void takeFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div className="flex flex-wrap gap-3">
        {templates.map((template) => {
          const uploadedSvg = uploads[template.id];

          return (
            <div
              key={template.id}
              className="admin-svg-template flex w-[300px] max-w-full flex-col gap-3 rounded-2xl border border-black/10 px-4 py-3 dark:border-white/15"
            >
              <div className="flex items-center gap-3">
                <div
                  className="admin-svg-preview h-[30px] w-[30px] shrink-0"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: safeSvgHtml(template.svg) }}
                />
                <p className="min-w-0 flex-1 truncate text-sm font-medium">
                  {template.name}
                </p>
                <button
                  type="button"
                  aria-label={`Загрузить SVG для ${template.name}`}
                  className="admin-icon-action inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
                  onClick={() => {
                    activeTemplateIdRef.current = template.id;
                    inputRef.current?.click();
                  }}
                >
                  <UploadIcon />
                </button>
                {uploadedSvg ? (
                  <Popup
                    label={`Действия ${template.name}`}
                    trigger={<MoreIcon />}
                    triggerClassName="admin-icon-action inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="admin-row-menu-item flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
                      onClick={() => onRemove(template.id)}
                    >
                      <TrashIcon />
                      Удалить
                    </button>
                  </Popup>
                ) : null}
              </div>
              {uploadedSvg ? (
                <div
                  className="admin-svg-preview mx-auto h-[250px] w-[250px]"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: uploadedSvg }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
    </div>
  );
}
