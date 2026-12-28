"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";

function isSvgFile(file: File) {
  return (
    file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")
  );
}

export function SvgTemplateDialog({
  title,
  submitLabel,
  initialName = "",
  initialSvgMarkup = "",
  requireFile,
  onSave,
  onClose,
}: {
  title: string;
  submitLabel: string;
  initialName?: string;
  initialSvgMarkup?: string;
  requireFile: boolean;
  onSave: (template: {
    name: string;
    file: File | null;
  }) => Promise<boolean>;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [file, setFile] = useState<File | null>(null);
  const [nameError, setNameError] = useState("");
  const [fileError, setFileError] = useState("");
  const [dragOver, setDragOver] = useState(false);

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

  function takeFile(nextFile: File | undefined) {
    if (!nextFile) {
      return;
    }

    if (!isSvgFile(nextFile)) {
      setFile(null);
      setFileError("Нужен файл SVG");
      return;
    }

    setFile(nextFile);
    setFileError("");
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    takeFile(event.dataTransfer.files[0]);
  }

  async function saveTemplate() {
    const nextName = name.trim();
    const nextNameError = nextName ? "" : "Введите название";
    const nextFileError =
      requireFile && !file ? "Загрузите SVG-лекало" : "";

    setNameError(nextNameError);
    setFileError(nextFileError);

    if (!nextName || (requireFile && !file)) {
      return;
    }

    const saved = await onSave({ name: nextName, file });
    if (!saved) {
      setFileError("Не удалось прочитать SVG-файл");
    }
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
        aria-labelledby="svg-template-dialog-title"
        className="admin-dialog relative z-10 flex w-full max-w-md flex-col gap-4 rounded-2xl border border-black/10 p-5 shadow-lg dark:border-white/15"
      >
        <h3
          id="svg-template-dialog-title"
          className="text-lg font-semibold tracking-tight"
        >
          {title}
        </h3>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Название
          <input
            type="text"
            value={name}
            maxLength={50}
            onChange={(event) => setName(event.target.value)}
            className="admin-field h-11 w-full max-w-full rounded-xl border px-4 text-sm font-normal outline-none"
          />
          {nameError ? (
            <span className="text-sm font-normal text-red-500">{nameError}</span>
          ) : null}
        </label>
        <input
          ref={inputRef}
          type="file"
          accept=".svg,image/svg+xml"
          className="hidden"
          onChange={(event) => takeFile(event.target.files?.[0])}
        />
        <button
          type="button"
          className="admin-secondary-action inline-flex h-10 w-fit cursor-pointer items-center rounded-full border px-4 text-sm font-semibold"
          onClick={() => inputRef.current?.click()}
        >
          Загрузить SVG-лекало
        </button>
        <div
          className={`admin-svg-drop flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-center text-sm ${
            dragOver ? "admin-svg-drop-active" : ""
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          {file ? (
            file.name
          ) : initialSvgMarkup ? (
            <>
              <div
                className="admin-svg-preview h-14 w-14"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: initialSvgMarkup }}
              />
              <span>Перетащите новый SVG-файл сюда</span>
            </>
          ) : (
            "Перетащите SVG-файл сюда"
          )}
        </div>
        {fileError ? (
          <p className="text-sm text-red-500">{fileError}</p>
        ) : null}
        <div className="flex justify-end">
          <button
            type="button"
            className="admin-primary-action inline-flex h-10 cursor-pointer items-center rounded-full px-5 text-sm font-semibold"
            onClick={() => {
              void saveTemplate();
            }}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
