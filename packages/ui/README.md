# @openmeet/ui

OpenMeet's React component library, distributed under AGPL-3.0-only. Parts of it are derived from Humain Foundation UI (Apache-2.0); see `NOTICE` and `LICENSE` in this folder. `node scripts/check-ui-overlap.mjs` measures how much still overlaps with that library. It is built on:

- [Base UI](https://base-ui.com) (`@base-ui/react`) for behavior, focus handling and ARIA
- Tailwind CSS 4 for styling, with `class-variance-authority`, `clsx` and `tailwind-merge` (`cn`)
- `sonner` for toasts and `lucide-react` for icons

The package ships TypeScript source. There is no build step: Next.js compiles it through `transpilePackages`.

```tsx
import { Button, toast } from "@openmeet/ui";
```

```css
/* app/globals.css */
@import "tailwindcss/theme.css" layer(theme);
@import "@openmeet/ui/styles.css";
@import "tailwindcss/utilities.css";
@source "../../../packages/ui/src";
```

## Theming

`src/styles.css` holds every design token.

- `:root` has the light values and `.dark` has the dark overrides. Brand colors follow `docs/BRAND.md`.
- `@theme inline` maps tokens to Tailwind utilities such as `bg-primary`, `text-muted-foreground`, `bg-soft-success`, `rounded-lg`, `shadow-sm` and `ease-smooth`. Because the mapping is inline, a utility reads the live CSS variable, so dark mode needs no extra classes.
- The `dark:` variant matches `.dark` on `<html>`, not the OS media query.

Dark mode is class based:

```tsx
<html suppressHydrationWarning>
  <head>
    <ThemeScript defaultTheme="light" storageKey="openmeet-theme" />
  </head>
  <body>
    <ThemeProvider defaultTheme="light" storageKey="openmeet-theme">{children}</ThemeProvider>
  </body>
</html>
```

`ThemeScript` sets the class before first paint, so the page never flashes. `ThemeProvider` saves the choice in localStorage under `openmeet-theme` (the key OpenMeet has always used) and stays in sync across tabs. Leave out `defaultTheme` to follow the OS setting. Read or change the theme with `useTheme()`, or with `useThemeOptional()` when the component may render outside a provider.

To change a color, edit its value in `styles.css`. Do not hard-code hex values in components.

## Adding a component

1. Create `src/components/<name>.tsx`. Add `"use client"` if it uses hooks, context or event handlers.
2. Wrap the matching Base UI primitive when one exists. Style it with token utilities only, and put variants in `cva`.
3. Accept `className` and merge it with `cn(...)` last, so callers can override.
4. Keep focus-visible rings (`focus-visible:ring-2 focus-visible:ring-ring`) and 44px touch targets on controls people tap.
5. Add `export * from "./components/<name>";` to `src/index.ts`.
6. Typecheck: `cd packages/ui && npx tsc --noEmit -p .`

For popup motion, use Base UI's `data-starting-style` and `data-ending-style` with transitions, or the helpers in `styles.css` (`animate-in`, `fade-in-0`, `zoom-in-95`, `slide-in-from-top-2` and their `out` counterparts).
