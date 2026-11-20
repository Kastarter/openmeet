# @openmeet/ui

React component library used by the OpenMeet web app (`apps/web`).

It is a fork of Humain Foundation UI, licensed under Apache-2.0. This folder holds a vendored, prebuilt copy of that library: the compiled `dist/` output plus the design tokens in `src/`. The component source, Storybook, tests and build scripts are not part of this fork, so there is no build step here. Changes are made directly to the files in `dist/` and `src/tokens.css`.

The package is private and is not published to npm.

## What is in here

| Path | Contents |
|------|----------|
| `dist/index.js`, `dist/index*.js` | React components (ES modules) |
| `dist/**/*.d.ts` | TypeScript declarations |
| `dist/styles.css` | Compiled Tailwind CSS v4 output, including all tokens. This is what `apps/web` imports. |
| `dist/wc/`, `dist/wc-react/` | Web Component builds of the same components (not used by `apps/web`) |
| `src/tokens.css` | Design tokens only, as CSS custom properties |
| `src/one.css` | Optional navigation and selection overrides from upstream. Not exported, not used. |

## Usage

`apps/web` imports the components and the compiled stylesheet:

```tsx
import { Button, ThemeProvider } from "@openmeet/ui";
```

```css
@import "@openmeet/ui/styles.css";
```

The package also exports `@openmeet/ui/tokens.css` (and the alias `@openmeet/ui/theme.css`) for apps that run their own Tailwind v4 build and only want the variables.

## Theming

All colors are CSS custom properties. Light mode values live on `:root` and dark mode values on `.dark`. Components read semantic tokens such as `--primary`, `--primary-hover`, `--primary-foreground`, `--ring`, `--soft-primary`, `--destructive` and `--soft-destructive`.

The brand family:

| Token | Light | Dark |
|-------|-------|------|
| `--primary` | `#d92d33` | `#ff474c` |
| `--primary-hover` | `#b91f25` | `#ff6b6f` |
| `--soft-primary` | `#d92d3319` | `#ff474c19` |
| `--ring` | `#d92d3380` | `#d92d3380` |
| `--chart-1` | `#d92d33` | `#d92d33` |
| `--custom-tw-gradient-from` / `-to` | `#ff474c` / `#d92d33` | same |
| `--opacity-primary-*` | `#d92d33` + alpha | `#ff474c` + alpha |
| `--air-50` to `--air-950` | red scale, `--air-500` is `#ff474c` | |

`--openmeet-air` and `--openmeet-aqua` are the two raw brand colors. `--openmeet-brand` and `--openmeet-brand-strong` are clearer aliases for them. The Tailwind palette scales (`--teal-*`, `--red-*` and so on) are the stock Tailwind values and are not brand colors.

The destructive `Button` is styled as a soft outline at rest and fills solid on hover, so it does not look like the red primary button. That override is the last rule in `dist/styles.css`.

## Changing brand colors

The rules for the brand palette are in `docs/BRAND.md` at the repository root.

1. Change the values in `src/tokens.css`.
2. Make the same change in `dist/styles.css`. It is minified, so search for the old hex value (for example `--primary:#d92d33`) and replace it. Both the `:root` block and the `.dark` block define most tokens.
3. Keep the two files in sync. `apps/web` only loads `dist/styles.css`.

For one-off overrides in the app, redefine the variables in `apps/web/app/globals.css` after the `@import` instead of editing this package.

## License and attribution

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The original library is Humain Foundation UI, copyright 2024-2026 Humain. The NOTICE file keeps the original attribution and lists the changes OpenMeet contributors made in this fork.
