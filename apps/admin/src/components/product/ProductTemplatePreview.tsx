"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { safeSvgHtml } from "@/lib/sanitize-svg";

const printAreaTemplate = {
  x: 200,
  y: 130,
  width: 200,
  height: 300,
};

type PrintZoneBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const resizeHandles: ResizeHandle[] = [
  "nw",
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
];

const minPrintZoneSize = 20;
const handleSize = 10;

function printZoneRects(root: ParentNode) {
  const named = root.querySelectorAll<SVGRectElement>(
    "#print-bounds, [id^='print-bounds-']",
  );
  if (named.length > 0) {
    return [...named];
  }

  return [...root.querySelectorAll<SVGRectElement>("#print-area rect, [id^='print-area-'] rect")];
}

function parseSvg(markup: string) {
  const safe = safeSvgHtml(markup);
  if (!safe || typeof DOMParser === "undefined") {
    return null;
  }

  const parsed = new DOMParser().parseFromString(safe, "image/svg+xml");
  if (parsed.querySelector("parsererror")) {
    return null;
  }

  return parsed.querySelector("svg");
}

function serializeSvg(svg: SVGSVGElement) {
  svg.querySelector("[data-print-handles]")?.remove();
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  return safeSvgHtml(svg.outerHTML);
}

function viewBoxSize(svg: SVGSVGElement) {
  const parts = (svg.getAttribute("viewBox") ?? "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
    return { width: parts[2], height: parts[3] };
  }

  return {
    width: Number(svg.getAttribute("width")) || 600,
    height: Number(svg.getAttribute("height")) || 700,
  };
}

function nextPrintIds(svg: SVGSVGElement) {
  if (!svg.querySelector("#print-area") && !svg.querySelector("#print-bounds")) {
    return { areaId: "print-area", boundsId: "print-bounds", clipId: "clip-print" };
  }

  let index = 2;
  while (
    svg.querySelector(`#print-area-${index}`) ||
    svg.querySelector(`#print-bounds-${index}`)
  ) {
    index += 1;
  }

  return {
    areaId: `print-area-${index}`,
    boundsId: `print-bounds-${index}`,
    clipId: `clip-print-${index}`,
  };
}

function clampBox(box: PrintZoneBox, svg: SVGSVGElement): PrintZoneBox {
  const size = viewBoxSize(svg);
  const width = Math.min(Math.max(box.width, minPrintZoneSize), size.width);
  const height = Math.min(Math.max(box.height, minPrintZoneSize), size.height);

  return {
    width,
    height,
    x: Math.min(Math.max(box.x, 0), size.width - width),
    y: Math.min(Math.max(box.y, 0), size.height - height),
  };
}

function handlePoint(box: PrintZoneBox, handle: ResizeHandle) {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const right = box.x + box.width;
  const bottom = box.y + box.height;

  switch (handle) {
    case "nw":
      return { x: box.x, y: box.y };
    case "n":
      return { x: cx, y: box.y };
    case "ne":
      return { x: right, y: box.y };
    case "e":
      return { x: right, y: cy };
    case "se":
      return { x: right, y: bottom };
    case "s":
      return { x: cx, y: bottom };
    case "sw":
      return { x: box.x, y: bottom };
    case "w":
      return { x: box.x, y: cy };
  }
}

function resizeBox(
  start: PrintZoneBox,
  handle: ResizeHandle,
  point: { x: number; y: number },
): PrintZoneBox {
  let { x, y, width, height } = start;
  const right = start.x + start.width;
  const bottom = start.y + start.height;

  if (handle.includes("w")) {
    x = Math.min(point.x, right - minPrintZoneSize);
    width = right - x;
  }
  if (handle.includes("e")) {
    width = Math.max(point.x - start.x, minPrintZoneSize);
  }
  if (handle.includes("n")) {
    y = Math.min(point.y, bottom - minPrintZoneSize);
    height = bottom - y;
  }
  if (handle.includes("s")) {
    height = Math.max(point.y - start.y, minPrintZoneSize);
  }

  return { x, y, width, height };
}

function renderHandles(svg: SVGSVGElement, box: PrintZoneBox) {
  svg.querySelector("[data-print-handles]")?.remove();
  const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
  group.setAttribute("data-print-handles", "true");

  for (const handle of resizeHandles) {
    const point = handlePoint(box, handle);
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("data-print-handle", handle);
    rect.setAttribute("x", String(point.x - handleSize / 2));
    rect.setAttribute("y", String(point.y - handleSize / 2));
    rect.setAttribute("width", String(handleSize));
    rect.setAttribute("height", String(handleSize));
    rect.setAttribute("rx", "2");
    rect.setAttribute("fill", "#ffffff");
    rect.setAttribute("stroke", "#1d4ed8");
    rect.setAttribute("stroke-width", "1.5");
    group.append(rect);
  }

  svg.append(group);
}

function readBox(rect: SVGRectElement): PrintZoneBox {
  return {
    x: Number(rect.getAttribute("x") ?? 0),
    y: Number(rect.getAttribute("y") ?? 0),
    width: Number(rect.getAttribute("width") ?? 0),
    height: Number(rect.getAttribute("height") ?? 0),
  };
}

function writeBox(rect: SVGRectElement, box: PrintZoneBox) {
  rect.setAttribute("x", String(box.x));
  rect.setAttribute("y", String(box.y));
  rect.setAttribute("width", String(box.width));
  rect.setAttribute("height", String(box.height));
}

function syncPrintContent(bounds: SVGRectElement, box: PrintZoneBox) {
  const content = bounds.closest("g")?.querySelector("[data-print-content]");
  if (!(content instanceof SVGSVGElement)) {
    return;
  }

  content.setAttribute("x", String(box.x));
  content.setAttribute("y", String(box.y));
  content.setAttribute("width", String(box.width));
  content.setAttribute("height", String(box.height));
}

function syncClipRect(svg: SVGSVGElement, bounds: SVGRectElement, box: PrintZoneBox) {
  const area = bounds.closest("g");
  const clipId =
    area?.getAttribute("clip-path")?.match(/url\(#([^)]+)\)/)?.[1] ??
    (bounds.id === "print-bounds"
      ? svg.querySelector("clipPath")?.id
      : bounds.id.replace("print-bounds", "clip-print"));

  const clipRect = clipId
    ? svg.querySelector(`#${CSS.escape(clipId)} rect`)
    : null;
  if (clipRect instanceof SVGRectElement) {
    writeBox(clipRect, box);
  }
}

function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number) {
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const matrix = svg.getScreenCTM();
  if (!matrix) {
    return { x: 0, y: 0 };
  }

  return point.matrixTransform(matrix.inverse());
}

function hasPrintZone(markup: string) {
  return /id=["']print-bounds(?:-\d+)?["']/.test(markup) ||
    /id=["']print-area(?:-\d+)?["']/.test(markup);
}

function removePrintArea(markup: string) {
  const svg = parseSvg(markup);
  if (!svg) {
    return markup;
  }

  svg
    .querySelectorAll("#print-area, [id^='print-area-']")
    .forEach((area) => area.remove());
  svg
    .querySelectorAll("#print-bounds, [id^='print-bounds-']")
    .forEach((bounds) => bounds.remove());
  svg.querySelectorAll("clipPath").forEach((clipPath) => {
    if (clipPath.id.startsWith("clip-print")) {
      clipPath.remove();
    }
  });

  return serializeSvg(svg) || markup;
}

function addPrintArea(markup: string) {
  const svg = parseSvg(markup);
  if (!svg || printZoneRects(svg).length > 0) {
    return markup;
  }

  const ids = nextPrintIds(svg);
  const box = clampBox(printAreaTemplate, svg);

  const clipPath = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
  clipPath.setAttribute("id", ids.clipId);
  const clipRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  writeBox(clipRect, box);
  clipRect.setAttribute("rx", "2");
  clipPath.append(clipRect);

  const defs =
    svg.querySelector("defs") ??
    svg.insertBefore(
      document.createElementNS("http://www.w3.org/2000/svg", "defs"),
      svg.firstChild,
    );
  defs.append(clipPath);

  const area = document.createElementNS("http://www.w3.org/2000/svg", "g");
  area.setAttribute("id", ids.areaId);
  const bounds = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  bounds.setAttribute("id", ids.boundsId);
  writeBox(bounds, box);
  bounds.setAttribute("fill", "rgba(59, 130, 246, 0.04)");
  bounds.setAttribute("stroke", "#3b82f6");
  bounds.setAttribute("stroke-width", "1.5");
  bounds.setAttribute("stroke-dasharray", "6,4");
  area.append(bounds);

  const details = svg.querySelector("#shadows-details");
  if (details) {
    svg.insertBefore(area, details);
  } else {
    svg.append(area);
  }

  return serializeSvg(svg) || markup;
}

export function ProductTemplatePreview({
  svg,
  onChange,
}: {
  svg: string;
  onChange?: (svg: string) => void;
}) {
  const previewRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    boundsId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const resizeRef = useRef<{
    boundsId: string;
    handle: ResizeHandle;
    start: PrintZoneBox;
  } | null>(null);
  const [markup, setMarkup] = useState(svg);
  const [selectedId, setSelectedId] = useState("");

  function updateMarkup(next: string) {
    setMarkup(next);
    onChange?.(next);
  }
  const printZoneExists = hasPrintZone(markup);

  useEffect(() => {
    const root = previewRef.current;
    if (!root) {
      return;
    }

    const svgNode = root.querySelector(":scope > svg");
    for (const rect of printZoneRects(root)) {
      const selected = rect.id === selectedId;
      rect.setAttribute("data-print-zone", "true");
      rect.setAttribute("tabindex", "0");
      rect.setAttribute("role", "button");
      rect.setAttribute("aria-pressed", selected ? "true" : "false");
      rect.setAttribute("aria-label", "Зона печати");
    }

    if (svgNode instanceof SVGSVGElement && selectedId) {
      const selected = svgNode.querySelector(`#${CSS.escape(selectedId)}`);
      if (selected instanceof SVGRectElement) {
        renderHandles(svgNode, readBox(selected));
        return;
      }
    }

    svgNode?.querySelector("[data-print-handles]")?.remove();
  }, [markup, selectedId]);

  function svgElement() {
    const svgNode = previewRef.current?.querySelector(":scope > svg");
    return svgNode instanceof SVGSVGElement ? svgNode : null;
  }

  function selectFromTarget(target: EventTarget | null) {
    const element = target instanceof Element ? target : null;
    const rect = element?.closest<SVGRectElement>(
      "[data-print-zone], #print-bounds, [id^='print-bounds-']",
    );
    if (rect?.id) {
      setSelectedId(rect.id);
      return rect;
    }

    setSelectedId("");
    return null;
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const svgNode = svgElement();
    const element = event.target instanceof Element ? event.target : null;
    const handle = element?.closest("[data-print-handle]")?.getAttribute(
      "data-print-handle",
    ) as ResizeHandle | null;

    if (handle && selectedId && svgNode) {
      const rect = svgNode.querySelector(`#${CSS.escape(selectedId)}`);
      if (rect instanceof SVGRectElement) {
        resizeRef.current = {
          boundsId: selectedId,
          handle,
          start: readBox(rect),
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }
    }

    const rect = selectFromTarget(event.target);
    if (!rect || !svgNode) {
      return;
    }

    const point = clientToSvg(svgNode, event.clientX, event.clientY);
    const box = readBox(rect);
    dragRef.current = {
      boundsId: rect.id,
      offsetX: point.x - box.x,
      offsetY: point.y - box.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const svgNode = svgElement();
    if (!svgNode) {
      return;
    }

    const resize = resizeRef.current;
    if (resize) {
      const rect = svgNode.querySelector(`#${CSS.escape(resize.boundsId)}`);
      if (!(rect instanceof SVGRectElement)) {
        return;
      }

      const point = clientToSvg(svgNode, event.clientX, event.clientY);
      const next = clampBox(resizeBox(resize.start, resize.handle, point), svgNode);
      writeBox(rect, next);
      syncClipRect(svgNode, rect, next);
      syncPrintContent(rect, next);
      renderHandles(svgNode, next);
      return;
    }

    const drag = dragRef.current;
    if (!drag) {
      return;
    }

    const rect = svgNode.querySelector(`#${CSS.escape(drag.boundsId)}`);
    if (!(rect instanceof SVGRectElement)) {
      return;
    }

    const point = clientToSvg(svgNode, event.clientX, event.clientY);
    const next = clampBox(
      {
        ...readBox(rect),
        x: point.x - drag.offsetX,
        y: point.y - drag.offsetY,
      },
      svgNode,
    );
    writeBox(rect, next);
    syncClipRect(svgNode, rect, next);
    syncPrintContent(rect, next);
    if (selectedId === drag.boundsId) {
      renderHandles(svgNode, next);
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const resize = resizeRef.current;
    dragRef.current = null;
    resizeRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if ((!drag && !resize) || !svgElement()) {
      return;
    }

    const live = previewRef.current?.querySelector(":scope > svg");
    if (live instanceof SVGSVGElement) {
      updateMarkup(serializeSvg(live) || markup);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          className="admin-secondary-action inline-flex h-10 cursor-pointer items-center rounded-full border border-black/10 px-4 text-sm font-semibold"
          onClick={() => {
            if (printZoneExists) {
              updateMarkup(removePrintArea(markup));
              setSelectedId("");
              return;
            }

            const next = addPrintArea(markup);
            updateMarkup(next);
            const parsed = parseSvg(next);
            const rects = parsed ? printZoneRects(parsed) : [];
            setSelectedId(rects[0]?.id ?? "");
          }}
        >
          {printZoneExists ? "Убрать зону печати" : "Добавить зону печати"}
        </button>
      </div>
      <div
        ref={previewRef}
        className="admin-svg-preview mx-auto aspect-square w-full max-w-[600px] overflow-hidden"
        data-zone-selected={selectedId ? "true" : "false"}
        data-selected-zone={selectedId}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        dangerouslySetInnerHTML={{ __html: safeSvgHtml(markup) }}
      />
    </div>
  );
}
