import type { StoreConfig } from "@/types";

/**
 * Variáveis CSS do tema da loja. Sobrescrevem os tokens padrão de globals.css
 * (tema escuro da Brava) apenas no que a loja define.
 */
export function themeCss(config: StoreConfig): string {
  const { theme } = config;
  const vars: Record<string, string> = {
    "--color-brand": theme.primary,
    "--color-brand-fg": theme.primaryForeground,
  };
  if (theme.displayFont === "baloo") {
    vars["--font-display"] = "var(--font-baloo), var(--font-inter), ui-sans-serif, sans-serif";
  }
  const p = theme.palette;
  if (p) {
    Object.assign(vars, {
      "--color-bg": p.bg,
      "--color-surface": p.surface,
      "--color-surface-2": p.surface2,
      "--color-surface-3": p.surface3,
      "--color-line": p.line,
      "--color-fg": p.fg,
      "--color-muted": p.muted,
      "--color-subtle": p.subtle,
      "--color-accent": p.accent,
      "--color-accent-fg": p.accentForeground,
      "--color-success": p.success,
      "--color-danger": p.danger,
      "--placeholder-from": p.surface2,
      "--placeholder-to": p.surface3,
      "--placeholder-glow": p.accent,
      "--featured-badge-bg": p.accent,
      "--featured-badge-fg": p.accentForeground,
      "color-scheme": p.colorScheme,
    });
  }
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}:${v.replace(/[;{}<>]/g, "")}`)
    .join(";");
  return `:root{${body}}`;
}
