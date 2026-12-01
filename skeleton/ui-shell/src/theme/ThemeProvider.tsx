import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import type { Theme } from "./types";

const ThemeContext = createContext<Theme | null>(null);

/** Spacing scale in px: space-1 .. space-6. */
const SPACE_SCALE = [4, 8, 12, 16, 24, 40] as const;
/** Type scale as multiples of the theme's base font size. */
const TEXT_SCALE: Record<string, number> = {
  sm: 0.85,
  base: 1,
  lg: 1.25,
  xl: 1.563,
  "2xl": 1.953,
};

/** Converts a theme into `--crypt-*` custom properties. */
export function themeToCssVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {
    "--crypt-font-family": theme.font.family,
    "--crypt-font-size-base": theme.font.sizeBase,
  };
  SPACE_SCALE.forEach((px, i) => {
    vars[`--crypt-space-${i + 1}`] = `${px}px`;
  });
  for (const [name, ratio] of Object.entries(TEXT_SCALE)) {
    vars[`--crypt-text-${name}`] =
      ratio === 1 ? "var(--crypt-font-size-base)" : `calc(var(--crypt-font-size-base) * ${ratio})`;
  }
  vars["--crypt-radius"] = "6px";
  vars["--crypt-hairline"] = "1px";
  vars["--crypt-outline-width"] = "2px";
  vars["--crypt-border"] = "var(--crypt-hairline) solid var(--crypt-colour-panel-edge)";
  vars["--crypt-elevation"] =
    "0 1px 2px rgb(0 0 0 / 0.25), 0 8px 24px rgb(0 0 0 / 0.18)";
  for (const [key, value] of Object.entries(theme.colours)) {
    vars[`--crypt-colour-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = value;
  }
  // Derived, not themed: no theme gains a hand-picked colour.
  vars["--crypt-colour-panel-hover"] =
    "color-mix(in srgb, var(--crypt-colour-panel), var(--crypt-colour-text) 12%)";
  for (const [key, value] of Object.entries(theme.effects)) {
    vars[`--crypt-effect-${key}`] = String(value);
  }
  return vars;
}

export interface ThemeProviderProps {
  theme: Theme;
  children?: ReactNode;
}

/** Writes theme tokens to custom properties on a wrapper element. */
export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={theme}>
      <div data-crypt-theme-root style={themeToCssVars(theme) as CSSProperties}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

/** Returns the active theme. Components read tokens, never `theme.id`. */
export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme must be used within a ThemeProvider");
  return theme;
}
