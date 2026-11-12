# H&H Patente: brand assets

| File                                          | Use                                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| `logo.svg` / `logo.png`                       | Full logo, navy, transparent background. Light backgrounds.                 |
| `logo-white.svg` / `logo-white.png`           | Full logo, white. Navy or dark backgrounds.                                 |
| `logo-mark.svg` / `logo-mark.png`             | Mark only (car, road, H-S-H, flag), for headers, favicons and small spaces. |
| `logo-mark-white.svg` / `logo-mark-white.png` | Mark only, white, for dark backgrounds.                                     |
| `app-icon.png`                                | 1024×1024 opaque app icon, white background.                                |
| `app-icon-navy.png`                           | 1024×1024 opaque app icon, navy background.                                 |

Use the SVGs wherever possible; the PNGs are 2048 px (full logo) and 1024 px (mark) wide.

## Colours

| Name               | Hex       |
| ------------------ | --------- |
| Navy (primary)     | `#0F2743` |
| Verde (flag green) | `#009246` |
| Bianco             | `#FFFFFF` |
| Rosso (flag red)   | `#CE2B37` |

## Typography

The wordmark ("H&H", "PATENTE B") is set in **Montserrat Bold** (SIL Open Font License) and
converted to outlines, so the font does not need to be installed to use the logo.

## Source

`source/` holds the original concept sheet and the scripts that rebuilt the logo as vectors: the mark
was traced from the top-right concept (`vectorize.py`), and the wordmark was retypeset in Montserrat,
fitted letter-by-letter to the original (`textfit.py`).
