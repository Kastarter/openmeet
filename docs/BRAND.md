# OpenMeet brand colors

The palette is the original one with a single change: the teal/green brand family becomes red, built from `#FF474C`. Neutrals, the lime "Oasis" accent (`#d0f94a`), success green, warning and info stay as they are.

## Brand family

| Token role | Old value | New value | Why |
|---|---|---|---|
| Brand mark (logo, icon, favicon, PWA theme) | `#00bfb2`, `#14b8a6` gradient | `#FF474C` | The brand color itself |
| Light mode `--primary` (button fills with white text) | `#009688` | `#D92D33` | White text on it is 4.8:1 (AA). White on `#FF474C` is only 3.36:1 |
| Light mode `--primary-hover` | `#00796b` | `#B91F25` | Darker step, 6.4:1 with white |
| Light mode accent text / icons on white (prototype `--teal`) | `#00796b` | `#C8242A` | 5.6:1 on white |
| Light mode accent hover (prototype `--teal-hover`) | `#00695c` | `#A81C21` | |
| Light mode soft tint (prototype `--teal-soft`, selected rows, chips) | `#e6f4f2` | `#FFEDEE` | |
| Dark mode `--primary` | `#00b89c` | `#FF474C` | Black foreground on it is 6.3:1, and dark mode already uses a black foreground |
| Dark mode `--primary-hover` | `#00c5a8` | `#FF6B6F` | |
| Chart 1 / gradient from / gradient to | `#009688`, `#00b89c` | `#D92D33`, `#FF474C` | |
| `--opacity-primary-*` alpha ramps | `#009688xx` / `#00b89cxx` | `#D92D33xx` / `#FF474Cxx` | Same alpha suffix, new base |

Keep Tailwind's own palette scales (for example a `--teal-500` entry inside a full Tailwind color scale) untouched. Only brand usages change.

## Danger vs. primary

Primary is now red, so destructive actions must not be a solid red fill that looks like a primary button. Destructive buttons use an outline/soft style: transparent or `--soft-danger` background, `--danger` text and border, and a solid fill only on hover. Danger stays `#dc2626`.

## Do not change

- Success stays green. It's a semantic signal, not brand.
- Layout, spacing, radii, typography, and component structure.
