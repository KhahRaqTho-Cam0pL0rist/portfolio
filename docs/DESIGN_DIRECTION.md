# Design Direction — Creative Student Portfolio

**Version:** 1.0 (Phase B Design Foundation)  
**Sources:** `PORTFOLIO_UI_UX_DESIGN_SPEC.md`, `Portfolio_SRS_v1.0.md` (v1.0.1), UI UX Pro Max research, Impeccable Craft Standards  

---

## 1. Visual Identity & Surface Modes

### 1.1 Primary Aesthetic Direction
**Editorial Creative Portfolio + Soft Modern Minimalism + Cinematic Storytelling.**

The Public Portfolio must feel like a curated creative director's monograph—warm, calm, and unmistakably media-first—rather than a SaaS landing page, corporate CV, or generic card template.

- **Public Portfolio Mode (*Experience*):** The student's visual work (portrait, video thumbnails, photography, project storytelling) leads; interface chrome recedes. High typographic authority, generous negative space, restrained soft surfaces, and deliberate asymmetry.
- **Admin Dashboard Mode (*Operate*):** Clean, neutral, high-clarity content editor optimized for speed, scannability, and zero-code confidence. Decoupled from the Public Portfolio theme so editing stays legible even if the Owner experiments with dark or bold public colors.

### 1.2 Visual Principles & Anti-Patterns

| Embrace | Explicitly Avoid |
|---|---|
| Oversized editorial display name paired with crisp Vietnamese body copy | Repeating identical boxed cards across every section |
| Warm off-white / pale mint surfaces + deep charcoal ink + teal accent | Generic SaaS gradients, neon glows, or decorative glassmorphism |
| Media-first 16:9 / 4:3 / 4:5 frames with clear aspect-ratio discipline | Nested cards, hard neobrutalist offset shadows, or arbitrary pill overload |
| Structural rhythm varied per section (editorial split → fact rail → grouped index → featured+grid → clean timeline) | Progress bars / fake percentage gauges for skills |
| Consistent Phosphor vector icons (`@phosphor-icons/react`, `regular` weight) | Emoji as structural icons or mixed icon libraries |
| Truthful empty-section hiding on Public Portfolio | Placeholder blocks or fabricated awards/clients |

> **Brief-vs-Rule Reconciliation:** While general minimalism advises against decorative kickers above every heading, `PORTFOLIO_UI_UX_DESIGN_SPEC.md` (§4.2, §4.5) explicitly specifies a Hero portfolio/discipline label and small uppercase category labels on Project Cards. We preserve those two purposeful metadata labels and omit redundant kickers on other section headings.

---

## 2. Section-by-Section Art Direction & Rhythm

Only enabled sections with published content render on the Public Portfolio. Each section uses a distinct structural composition so the page reads like a visual story rather than repeated blocks:

1. **Header / Navigation (`PublicHeader`):**
   - **Top-of-page (Hero state):** Minimal transparent bar showing a subtle monogram/display name on the left and subdued anchor links (or compact menu trigger on mobile) on the right so the Hero owns the first viewport.
   - **Scrolled state:** Compact sticky bar (`64px` desktop, `56px` mobile) with readable translucent/solid surface, `1px` hairline bottom border, subtle shadow, active-section underline indicator, and restrained Contact CTA.
   - Only links to enabled, non-empty sections. No prominent Admin link on the public header (subtle footer link or direct `/admin/login`).

2. **Hero / Introduction (`#hero`):**
   - **Desktop (12-col asymmetric split):** Left 7 columns carry the discipline label, oversized student display name (`clamp(2.75rem, 6vw, 5.25rem)`), concise positioning headline, optional opt-in Career Direction line (rendered *only* when `show_career_direction = true` and non-empty), short bio, and primary/secondary CTAs (`Khám phá dự án` / `Liên hệ`). Right 5 columns showcase the framed portrait (`4:5` ratio) with subtle border, restrained corner radius (`16px`), and up to 2 optional truthful metadata chips (e.g., `availability_label`, discipline).
   - **Mobile (`360–430px`):** Stacked layout—display name & headline first, well-cropped portrait (`4:5` or `1:1` with configurable `object-position`), then CTAs with `>= 44px` tap targets.

3. **About & Career Direction (`#about`):**
   - **Composition:** Editorial 2-column split—long-form narrative (`65–72ch` max measure, optional italic `Newsreader` pull-quote for creative philosophy) paired with a structured metadata column (University, Major, Academic Year, Location, and **Career Direction** callout when `show_career_direction = true` and non-empty).
   - No boxed card wrapper around prose; separated by hairline dividers and generous vertical whitespace (`--space-section`).

4. **Skills (`#skills`):**
   - **Composition:** Categorized editorial index (default `grouped-grid`)—group title on a subtle top hairline rule, skills listed with optional Phosphor/custom icon, name, optional short description, and optional owner-authored `proficiency_label` badge (never numeric progress bars).
   - Supports 3 variants: `categorized`, `icon-grid`, `list`.

5. **Featured Projects & Project Listing (`#projects`):**
   - **Primary focal section after Hero.** Framed on `--color-surface-soft` (pale mint tint in default theme) with generous vertical padding so the showcase feels like a dedicated gallery room.
   - **Tag Filter Bar:** Interactive, keyboard-accessible tag filter (`Tất cả` + published `project_tags`) when tags exist.
   - **Editorial Grid Hierarchy:**
     - **Featured Project Lead:** When a featured project exists in `featured-plus-grid` or `Editorial Mint`, it can span wider (2 columns on desktop or full-width split lead) with a larger 16:9 media frame.
     - **Standard Project Cards:** 3 columns on desktop (`>=1280px`), 2 columns on tablet (`768–1279px`), 1 column on mobile (`<768px`). Consistent `16:9` media frame, subtle border, restrained `12px` radius, centered Play affordance button for video projects, uppercase tag/category line, bold title, 2–3 line description, role + participation-type metadata row, and explicit action links (`Xem chi tiết` + optional external destination).
   - **Project Detail (`/projects/:slug`):** Full editorial case-study page with back link, hero media (cover image or click-to-load YouTube/Vimeo embed), role/participation/dates/tools metadata strip, full description, multi-image gallery with keyboard-accessible lightbox, and safe external link CTA.

6. **Experience (`#experience`) & Education (`#education`):**
   - **Composition:** Clean editorial timeline with left date rail (`tabular-nums`) and right content column (role/institution, organization/major, description, optional logo, and optional achievements block). Collapses cleanly into stacked entries with hairline dividers on mobile—no cramped vertical timeline tracks on narrow screens.

7. **Workflow / Creative Process (`#workflow`):**
   - **Composition:** Horizontal numbered step progression on desktop (3–5 columns depending on owner-defined step count, using subtle step index `01`, `02`... because sequence carries real meaning here), clean vertical stack on mobile. Renders only owner-authored steps.

8. **Contact (`#contact`) & Footer (`PublicFooter`):**
   - **Composition:** High-impact closing editorial statement ("Cùng kết nối cho dự án tiếp theo" / owner override) paired with visible `social_links` (email converted cleanly to `mailto:`, external social links with `rel="noopener noreferrer"` and clear accessible names).
   - **Footer:** Compact single-row copyright, quick back-to-top anchor, and discreet owner sign-in link.

---

## 3. Templates vs. Themes Architecture

Template (`template_key`) and Theme (`theme_key` + `color_config`) are strictly orthogonal (SRS BR-11):

| Template (`template_key`) | Visual Character | Hero Variant | Projects Variant | Media & Grid Rhythm |
|---|---|---|---|---|
| **`editorial-mint`** *(Default)* | Soft Modern Minimalism, warm paper & pale mint gallery rooms, balanced editorial typography | `split` (7/5 text + framed portrait) | `featured-plus-grid` (featured lead + 3-col grid) | `16:9` project media, `4:5` portrait, `12px–16px` radii, hairline borders |
| **`cinematic-dark`** | Atmospheric film-director showcase, dramatic wide framing, quiet chrome, high-contrast media focus | `editorial` (full-bleed moody frame + lower-third title lockup) | `two-column` (large cinematic 16:9 widescreen cards) | `16:9` / `21:9` hero accent, `8px` crisp radii, deep layered surfaces |
| **`creative-grid`** | Contemporary studio index, structured asymmetric bento/masonry rhythm, sharper typographic contrast | `centered` (compact editorial lockup + panoramic media strip) | `three-column` (asymmetric 12-col editorial grid with varied card spans) | Mixed `16:9` & `4:3` deliberate frames, `6px` crisp corners, visible grid hairlines |

> Switching `template_key` changes layout composition and default component variants without mutating content or wiping the Owner's selected `theme_key` / `color_config` (unless Owner explicitly clicks "Reset to template defaults").

---

## 4. Media Presentation & Fallback Strategy

- **Images:** Lazy-loaded below the fold (`loading="lazy"`, `decoding="async"`), Hero portrait eager (`fetchPriority="high"`). Explicit `aspect-ratio` containers prevent CLS. Clean neutral placeholder frame (subtle surface + Phosphor `Image` icon) when `cover_media` or `avatar` is absent or fails to load.
- **Videos (MVP External Embeds Only):**
  - **YouTube / Vimeo:** Project cards render thumbnail/poster image + centered Play button (`aria-label="Phát video: <title>"`). The iframe mounts **only after user click** (never autoplayed with sound; zero iframe weight on initial card grid load).
  - **Google Drive / Other External:** Treated as safe external link card with thumbnail (if uploaded) and clear external CTA (`Mở trên Google Drive` / `Xem sản phẩm`). Never rendered as an unverified iframe.
- **Gallery:** Supports multi-image grid/carousel with keyboard (`ArrowLeft`, `ArrowRight`, `Escape`), touch swipe, captions, and `alt_text`.

---

## 5. Responsive Breakpoints & Vietnamese Typography Rules

| Tier | Width | Container Max | Grid Columns | Gutter |
|---|---|---|---|---|
| Mobile | `360px – 767px` | `100%` (`px-4` / `20px`) | 4 cols (1-col cards) | `16px` |
| Tablet | `768px – 1279px` | `100%` (`px-8` / `32px`) | 8 cols (2-col cards) | `24px` |
| Desktop | `1280px – 1599px` | `1200px` | 12 cols (3-col cards) | `28px` |
| Wide Desktop | `1600px+` | `1320px` | 12 cols (3-col cards, spacious margins) | `32px` |

- **Vietnamese Diacritic Protection:** `line-height` on display headings never drops below `1.08` (preventing stacked accents like `ệ`, `ổ`, `ữ` from colliding across lines); uppercase labels use `letter-spacing: 0.08em` and `line-height: 1.4`. Long Vietnamese project titles wrap cleanly with `text-wrap: balance` on headings and `overflow-wrap: break-word` on cards.
