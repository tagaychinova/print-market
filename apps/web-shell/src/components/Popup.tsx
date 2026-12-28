"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type PopupProps = {
  label: string;
  trigger: ReactNode;
  triggerClassName: string;
  triggerStyle?: CSSProperties;
  children: ReactNode;
};

export function Popup({
  label,
  trigger,
  triggerClassName,
  triggerStyle,
  children,
}: PopupProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
        className={triggerClassName}
        style={triggerStyle}
      >
        {trigger}
      </button>
      {open ? (
        <div
          role="menu"
          className="account-menu absolute right-0 z-20 mt-2 min-w-36 rounded-xl border border-black/10 bg-white p-1 shadow-lg dark:border-white/15 dark:bg-zinc-900"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
