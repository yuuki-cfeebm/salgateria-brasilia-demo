"use client";

import type { ReactNode } from "react";

/* Peças de formulário compartilhadas pelos checkouts */
export const inputCls = (error: boolean) =>
  `h-12 w-full rounded-2xl border bg-surface-2 px-4 text-[15px] text-fg placeholder:text-subtle outline-none transition focus:ring-4 ${
    error ? "border-danger/70 focus:ring-danger/10" : "border-line focus:border-brand/60 focus:ring-brand/10"
  }`;

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block" data-error={error ? "true" : undefined}>
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function OptionCard({
  active,
  onClick,
  children,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      disabled={disabled}
      className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-center transition disabled:opacity-50 ${
        active ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface-2 text-muted hover:border-subtle"
      }`}
    >
      {children}
    </button>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-muted">
      <span>{label}</span>
      <span className="text-fg tabular-nums">{value}</span>
    </div>
  );
}
