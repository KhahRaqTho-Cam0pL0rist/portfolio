# Design Tokens — Creative Student Portfolio

**Version:** 1.0 (Phase B Design Foundation)  
**Architecture:** 3-Layer CSS Custom Properties (`Primitive → Semantic → Component`) in `frontend/src/styles/tokens.css` and `frontend/src/styles/themes/*.css`.  

> All components MUST consume semantic or component tokens—never scatter raw hex colors, arbitrary spacing, or magic z-index values in JSX/CSS.

---

## 1. Typography Tokens

All three font families are verified in Google Fonts with full `latin | latin-ext | vietnamese` subsets.

```css
:root {
  --font-display: 'Bricolage Grotesque', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
  --font-body: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
  --font-editorial: 'Newsreader', Georgia, serif;
  --font-mono: ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Menlo, monospace;

  /* Fluid Type Scale (Vietnamese-safe line heights) */
  --text-hero: clamp(2.5rem, 5.5vw, 4.75rem);      /* 40px -> 76px */
  --leading-hero: 1.08;
  --tracking-hero: -0.03em;

  --text-h1: clamp(2rem, 3.8vw, 3.25rem);          /* 32px -> 52px */
  --leading-h1: 1.14;
  --tracking-h1: -0.025em;

  --text-h2: clamp(1.5rem, 2.6vw, 2.25rem);        /* 24px -> 36px */
  --leading-h2: 1.2;
  --tracking-h2: -0.02em;

  --text-h3: clamp(1.1875rem, 1.5vw, 1.375rem);    /* 19px -> 22px */
  --leading-h3: 1.3;
  --tracking-h3: -0.01em;

  --text-body-lg: 1.125rem;                        /* 18px */
  --leading-body-lg: 1.65;

  --text-body: 1rem;                               /* 16px */
  --leading-body: 1.65;

  --text-sm: 0.875rem;                             /* 14px */
  --leading-sm: 1.55;

  --text-xs: 0.75rem;                              /* 12px */
  --leading-xs: 1.4;
  --tracking-label: 0.08em;

  --measure-prose: 66ch;
}
```

**Google Fonts Import:**
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400;1,6..72,500&display=swap"
  rel="stylesheet"
/>
```

---

## 2. Color Tokens & 4 Theme Presets

### 2.1 Customizable Owner Color Keys (`user_settings.color_config`)
Maps 1-to-1 with SRS FR-31 and Database Design `user_settings.color_config`:

| `color_config` Key | CSS Variable | Purpose |
|---|---|---|
| `background` | `--color-bg` | Primary page canvas |
| `surface` | `--color-surface` | Elevated panels, project cards, popovers |
| `primary` | `--color-primary` | Primary CTA, active states, links, highlights |
| `heading` | `--color-heading` | Display & section headings |
| `body` | `--color-body` | Primary body copy |
| `muted` | `--color-muted` | Secondary metadata, timestamps, captions |
| `border` | `--color-border` | Hairlines, dividers, input & card borders |

Derived tokens computed automatically via `color-mix()` (with static fallbacks):
- `--color-surface-soft`: soft tinted section band (e.g., mint gallery room).
- `--color-primary-hover`: `color-mix(in srgb, var(--color-primary) 86%, black)` (light) / `white` (dark).
- `--color-on-primary`: auto-computed `#FFFFFF` or `#111816` based on luminance for `>= 4.5:1` contrast.
- `--color-focus-ring`: `var(--color-primary)` with `2px solid` + `2px` offset.

### 2.2 Preset 1: `editorial-mint` (Default)
| Token | Value | Contrast Check |
|---|---|---|
| `--color-bg` | `#F6F7F3` | Canvas (warm off-white) |
| `--color-surface` | `#FFFFFF` | Card / elevated surface |
| `--color-surface-soft` | `#E8F2EC` | Pale mint gallery section surface |
| `--color-primary` | `#1E7A69` | `5.04:1` on `#FFFFFF`, `4.73:1` on `#F6F7F3` (AA Pass) |
| `--color-primary-hover` | `#176254` | `6.98:1` on `#FFFFFF` |
| `--color-on-primary` | `#FFFFFF` | `5.04:1` on `#1E7A69` (AA Pass) |
| `--color-heading` | `#1C2824` | `14.6:1` on `#F6F7F3` (AAA Pass) |
| `--color-body` | `#3A4944` | `9.1:1` on `#F6F7F3` (AAA Pass) |
| `--color-muted` | `#5B6B65` | `5.18:1` on `#F6F7F3`, `4.76:1` on `#E8F2EC` (AA Pass) |
| `--color-border` | `#D7E2DC` | Subtle green-gray hairline |
| `--color-accent-warm` | `#B24E32` | Restrained warm terracotta micro-accent (`5.04:1` on `#FFFFFF`, AA Pass) |

### 2.3 Preset 2: `cinematic-dark`
| Token | Value | Contrast Check |
|---|---|---|
| `--color-bg` | `#101413` | Deep cinema charcoal-pine |
| `--color-surface` | `#171D1B` | Elevated dark card surface |
| `--color-surface-soft` | `#141B19` | Subtle dark gallery room |
| `--color-primary` | `#4EC4AC` | `9.2:1` on `#101413` (AAA Pass) |
| `--color-primary-hover` | `#6CD4BF` | High-clarity hover state |
| `--color-on-primary` | `#0B1714` | `9.6:1` on `#4EC4AC` (AAA Pass) |
| `--color-heading` | `#F2F5F3` | `16.4:1` on `#101413` (AAA Pass) |
| `--color-body` | `#C9D3CF` | `11.8:1` on `#101413` (AAA Pass) |
| `--color-muted` | `#91A19B` | `6.7:1` on `#101413` (AA Pass) |
| `--color-border` | `#27322E` | Crisp dark hairline |
| `--color-accent-warm` | `#E0876A` | Warm film amber-coral |

### 2.4 Preset 3: `warm-neutral`
| Token | Value | Contrast Check |
|---|---|---|
| `--color-bg` | `#FAF7F2` | Warm editorial alabaster |
| `--color-surface` | `#FFFFFF` | Crisp card surface |
| `--color-surface-soft` | `#F2EBE1` | Soft sand gallery tint |
| `--color-primary` | `#9E4A2C` | `5.8:1` on `#FAF7F2` (AA Pass) |
| `--color-primary-hover` | `#7F3920` | Deep terracotta hover |
| `--color-on-primary` | `#FFFFFF` | `6.1:1` on `#9E4A2C` (AA Pass) |
| `--color-heading` | `#231E1A` | `15.5:1` on `#FAF7F2` (AAA Pass) |
| `--color-body` | `#463E38` | `9.7:1` on `#FAF7F2` (AAA Pass) |
| `--color-muted` | `#6E635B` | `5.3:1` on `#FAF7F2` (AA Pass) |
| `--color-border` | `#E4DBD0` | Warm parchment hairline |
| `--color-accent-warm` | `#2A7265` | Cool sage counterbalance |

### 2.5 Preset 4: `bold-creative`
| Token | Value | Contrast Check |
|---|---|---|
| `--color-bg` | `#F8F7F4` | Gallery white-stone |
| `--color-surface` | `#FFFFFF` | Pure card surface |
| `--color-surface-soft` | `#EFECE4` | Warm studio stone |
| `--color-primary` | `#1D4ED8` | `6.4:1` on `#F8F7F4` (AA Pass) |
| `--color-primary-hover` | `#1E40AF` | Deep cobalt hover |
| `--color-on-primary` | `#FFFFFF` | `6.7:1` on `#1D4ED8` (AA Pass) |
| `--color-heading` | `#121417` | `17.5:1` on `#F8F7F4` (AAA Pass) |
| `--color-body` | `#323842` | `11.1:1` on `#F8F7F4` (AAA Pass) |
| `--color-muted` | `#5A6270` | `5.7:1` on `#F8F7F4` (AA Pass) |
| `--color-border` | `#D8DCE3` | Architectural hairline |
| `--color-accent-warm` | `#D94826` | Editorial vermilion accent |

### 2.6 Status & Admin Semantic Tokens (Theme-Independent in Admin)
```css
:root {
  --color-status-success: #15803D;
  --color-status-success-bg: #ECFDF3;
  --color-status-warning: #B45309;
  --color-status-warning-bg: #FFFBEB;
  --color-status-danger: #B91C1C;
  --color-status-danger-bg: #FEF2F2;
  --color-status-info: #1D4ED8;
  --color-status-info-bg: #EFF6FF;
}
```

### 2.7 Runtime Contrast Validation Rule (Appearance Editor)
When the Owner customizes `color_config`, compute WCAG 2.1 relative luminance contrast ratios client-side:
- Warn if `contrast(body, background) < 4.5` or `contrast(body, surface) < 4.5`.
- Warn if `contrast(heading, background) < 3.0` or `contrast(primary, surface) < 3.0`.
- Display clear Vietnamese warning with the exact ratio and a 1-click "Khôi phục màu mặc định" button.

---

## 3. Spacing, Layout, Radius, Elevation & Z-Index Tokens

```css
:root {
  /* 4/8px Spacing Scale */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
  --space-24: 6rem;     /* 96px */

  /* Section Vertical Rhythm */
  --space-section-y: clamp(4rem, 8vw, 7rem);
  --space-section-gap: clamp(2rem, 4vw, 3.5rem);

  /* Layout & Header */
  --container-max: 75rem;         /* 1200px */
  --container-wide: 82.5rem;      /* 1320px */
  --header-height-desktop: 4rem;  /* 64px */
  --header-height-mobile: 3.5rem; /* 56px */
  --scroll-offset: 5.5rem;        /* 88px: header + breathing room */

  /* Restrained Border Radii */
  --radius-sm: 0.375rem;  /* 6px: badges, inputs */
  --radius-md: 0.625rem;  /* 10px: buttons, small panels */
  --radius-lg: 0.875rem;  /* 14px: project cards, media frames */
  --radius-xl: 1.125rem;  /* 18px: hero portrait frame, dialogs */
  --radius-full: 9999px;  /* circular play button, avatar */

  /* Soft Offset Elevation (never zero-offset colored halos) */
  --shadow-header: 0 4px 20px -4px rgba(16, 24, 20, 0.08);
  --shadow-card: 0 2px 10px -2px rgba(16, 24, 20, 0.05);
  --shadow-card-hover: 0 14px 32px -10px rgba(16, 24, 20, 0.12);
  --shadow-dialog: 0 24px 60px -12px rgba(16, 24, 20, 0.24);

  /* Icon Sizing (Phosphor regular stroke) */
  --icon-sm: 16px;
  --icon-md: 20px;
  --icon-lg: 24px;

  /* Z-Index Scale */
  --z-base: 0;
  --z-sticky-nav: 40;
  --z-mobile-drawer: 50;
  --z-modal-backdrop: 60;
  --z-modal: 70;
  --z-toast: 80;
}
```

### Browser Surface Styling
Style `::selection` (tinted `--color-primary` at 18% opacity + `--color-heading`), `caret-color: var(--color-primary)`, `:focus-visible` (`2px solid var(--color-focus-ring); outline-offset: 2px`), `text-underline-offset: 0.22em`, and `font-variant-numeric: tabular-nums` on dates/metrics.
