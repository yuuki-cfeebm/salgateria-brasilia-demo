"use client";

import { Minus, Plus, Trash2 } from "lucide-react";

type Props = {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  /** Mostra lixeira quando value === 1 e min === 0 */
  allowRemove?: boolean;
  size?: "sm" | "md";
};

export function QuantityStepper({ value, onChange, min = 1, allowRemove, size = "md" }: Props) {
  const btn = size === "md" ? "size-11" : "size-8";
  const icon = size === "md" ? "size-5" : "size-4";
  const showTrash = allowRemove && value <= 1;

  return (
    <div className={`flex items-center rounded-full border border-line bg-surface-2 ${size === "md" ? "p-1" : "p-0.5"}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={!allowRemove && value <= min}
        className={`${btn} grid place-items-center rounded-full transition hover:bg-surface-3 disabled:opacity-30 ${showTrash ? "text-danger" : "text-brand"}`}
        aria-label={showTrash ? "Remover item" : "Diminuir quantidade"}
      >
        {showTrash ? <Trash2 className={icon} /> : <Minus className={icon} />}
      </button>
      <span className={`min-w-7 text-center font-bold tabular-nums ${size === "md" ? "text-base" : "text-sm"}`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= 99}
        className={`${btn} grid place-items-center rounded-full text-brand transition hover:bg-surface-3 disabled:opacity-30`}
        aria-label="Aumentar quantidade"
      >
        <Plus className={icon} />
      </button>
    </div>
  );
}
