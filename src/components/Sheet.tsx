"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** "center": bottom sheet no celular, modal centralizado no desktop · "right": drawer lateral no desktop */
  variant?: "center" | "right";
  label: string;
  className?: string;
};

const DURATION = 300;

/** Bloqueia o scroll do body enquanto houver qualquer sheet aberto */
let openCount = 0;
function lockScroll(lock: boolean) {
  openCount += lock ? 1 : -1;
  document.body.style.overflow = openCount > 0 ? "hidden" : "";
}

export function Sheet({ open, onClose, children, variant = "center", label, className = "" }: SheetProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      return () => cancelAnimationFrame(id);
    }
    setVisible(false);
    const t = setTimeout(() => setMounted(false), DURATION);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted]);

  if (!mounted) return null;

  const position =
    variant === "right"
      ? "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px] sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:h-dvh sm:w-[440px] sm:rounded-none sm:rounded-l-[28px]"
      : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px] md:inset-0 md:m-auto md:h-fit md:max-h-[88dvh] md:w-[min(920px,92vw)] md:rounded-[28px]";

  const hidden =
    variant === "right"
      ? "translate-y-full sm:translate-y-0 sm:translate-x-full"
      : "translate-y-full md:translate-y-6 md:scale-[0.97] md:opacity-0";

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`absolute flex flex-col overflow-hidden border border-line bg-surface shadow-2xl shadow-black/60 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${position} ${visible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : hidden} ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
