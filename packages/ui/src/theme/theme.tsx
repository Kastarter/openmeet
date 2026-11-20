// No "use client" here: ThemeScript renders on the server inside <head>.
// The provider and hooks live in a client module and are re-exported below.

import { DEFAULT_THEME_STORAGE_KEY, type ThemePreference } from "./theme-core";

export { ThemeProvider, useTheme, useThemeOptional } from "./theme-provider";
export type { ThemeContextValue, ThemeProviderProps } from "./theme-provider";
export { DEFAULT_THEME_STORAGE_KEY } from "./theme-core";
export type { Theme, ThemePreference } from "./theme-core";

export interface ThemeScriptOptions {
  /** localStorage key that holds the saved choice. Defaults to "openmeet-theme". */
  storageKey?: string;
  /** Used when nothing is saved: "light", "dark" or "system". Defaults to "system". */
  defaultTheme?: ThemePreference | (string & {});
  /** Set "class" (default) or the name of an attribute such as "data-theme". */
  attribute?: string;
}

export interface ThemeScriptProps extends Omit<ThemeScriptOptions, "attribute"> {
  /** CSP nonce for the inline script. */
  nonce?: string;
}

/** JSON-encode a value and make it safe to drop inside a <script> tag. */
function scriptLiteral(value: string) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * Source of the inline script that sets the theme before first paint.
 * Order: saved choice, then the default ("system" asks the OS).
 */
export function getThemeScript({
  storageKey = DEFAULT_THEME_STORAGE_KEY,
  defaultTheme = "system",
  attribute = "class",
}: ThemeScriptOptions = {}): string {
  const fallback =
    defaultTheme === "dark" || defaultTheme === "system" ? defaultTheme : "light";

  return [
    "(function(){try{",
    `var k=${scriptLiteral(storageKey)},d=${scriptLiteral(fallback)},a=${scriptLiteral(attribute)};`,
    "var t=null;try{t=localStorage.getItem(k)}catch(e){}",
    "if(t!=='light'&&t!=='dark'){",
    "t=d==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):d}",
    "var r=document.documentElement;r.style.colorScheme=t;",
    "if(a==='class'){r.classList.remove('light','dark');r.classList.add(t)}else{r.setAttribute(a,t)}",
    "}catch(e){}})();",
  ].join("");
}

/**
 * Put this in <head>. It runs before React loads so the page never flashes
 * the wrong theme. Use the same storageKey and defaultTheme as ThemeProvider.
 */
export function ThemeScript({ storageKey, defaultTheme, nonce }: ThemeScriptProps = {}) {
  return (
    <script
      nonce={nonce}
      // Plain inline script. The content is built from JSON-escaped values only.
      dangerouslySetInnerHTML={{ __html: getThemeScript({ storageKey, defaultTheme }) }}
    />
  );
}
