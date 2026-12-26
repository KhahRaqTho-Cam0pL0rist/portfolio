# Motion & Scroll Experience Specification

**Version:** 1.0 (Phase B Design Foundation)  
**Sources:** `PORTFOLIO_UI_UX_DESIGN_SPEC.md` §8, `AGENT_UI_UX_SETUP_AND_BUILD_PROMPT.md` §5, UI UX Pro Max UX Guidelines, Impeccable Craft Floor  

---

## 1. Animation Architecture & Library Policy

- **One Coherent Stack:**
  1. **CSS Transitions & Keyframes + `IntersectionObserver`** for navigation reveal, active-section scroll spy, hover/focus micro-interactions, and standard viewport reveals.
  2. **`motion` (`motion/react`)** *(single lightweight animation library, installed only for coordinated Hero entrance, mobile drawer/lightbox transitions, and subtle desktop-only Hero scroll-linked framing)* — strictly isolated inside `src/components/motion/*` and `src/hooks/*`.
- **No Overlapping Libraries:** Do not add GSAP, AOS, Locomotive Scroll, or Lenis alongside `motion`.
- **GPU-Composited Properties Only:** Animate `transform` and `opacity` (plus restrained `clip-path` / `background-color` / `border-color` / `box-shadow` transitions on interactive state changes). Never animate layout-thrashing properties (`top`, `left`, `height`, `width`, `margin`) on scroll.

---

## 2. Centralized Motion Tokens (`frontend/src/styles/tokens.css`)

```css
:root {
  /* Durations */
  --duration-quick: 150ms;     /* hover, focus, active underline, button press */
  --duration-ui: 240ms;        /* tabs, dropdowns, switches, card elevation */
  --duration-nav: 280ms;       /* hero -> sticky header transition */
  --duration-reveal: 520ms;    /* section heading & media entrance */
  --duration-hero: 560ms;      /* initial hero staggered entrance */

  /* Stagger */
  --stagger-step: 65ms;        /* related items (project cards, nav links) */
  --stagger-max: 260ms;        /* hard cap so last item never feels delayed */

  /* Easing (Exponential ease-out — crisp start, calm settle) */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-standard: cubic-bezier(0.22, 1, 0.36, 1);
}
```

---

## 3. Initial Hero State & Entrance Choreography

- **No Preloader / No Blocking Curtain:** Content is immediately accessible and readable on first paint.
- **Subdued Initial Navigation:** At `scrollY ≈ 0`, `PublicHeader` sits transparently over the top of the Hero with minimal visual chrome (display name / monogram + subtle links, zero background bar, zero border, zero shadow) so the Hero display name and portrait dominate the first viewport.
- **Restrained Hero Entrance (Total < 650ms):**
  1. `0ms`: Discipline label + Display Name (`opacity: 0 → 1`, `translateY: 16px → 0`, `520ms`, `--ease-out-expo`).
  2. `90ms`: Positioning headline, optional Career Direction line, short bio, and CTAs (`opacity: 0 → 1`, `translateY: 12px → 0`, `480ms`).
  3. `150ms`: Framed portrait panel (`opacity: 0 → 1`, `scale: 0.97 → 1`, `560ms`, `--ease-out-expo`).

---

## 4. Scroll-Revealed Sticky Navigation (`useScrolledHeader`)

### 4.1 Sentinel & Hysteresis Mechanism (Zero Flicker, Zero Layout Jump)
- Reserve a fixed header slot (`position: fixed; top: 0; inset-x: 0; height: var(--header-height-desktop)`) from initial render so transitioning between states causes **0px layout shift (CLS = 0)**.
- Place an invisible, non-interactive sentinel `<div data-nav-sentinel aria-hidden="true" />` inside the Hero section positioned at **20% of Hero height** (within the required 15–25% threshold).
- **Hysteresis Buffer:**
  - Transition **Hero → Sticky (`isScrolled = true`)** when the sentinel scrolls past the top viewport edge (≥ 20% of Hero scrolled).
  - Transition **Sticky → Hero (`isScrolled = false`)** only when scrolling back above ~12% of Hero height (using a second top-buffer check or `rootMargin` hysteresis), preventing any oscillation/flicker right on the threshold.
- **Visual Transition (`280ms`, `--ease-standard`):**
  - **Initial Hero State:** `background: transparent`, `border-bottom-color: transparent`, `box-shadow: none`, full nav links gently subdued (or compact brand-only until revealed, per template).
  - **Scrolled Sticky State:** `background: color-mix(in srgb, var(--color-bg) 92%, transparent)` with subtle `backdrop-filter: blur(10px)` (fallback solid `var(--color-bg)`), `border-bottom: 1px solid var(--color-border)`, `box-shadow: var(--shadow-header)`, full nav links & Contact CTA smoothly revealed (`opacity: 1`, `translateY: 0`).

---

## 5. Smooth Section Navigation & Active Scroll Spy (`useActiveSection`)

- **Scroll Offset Protection (WCAG 2.2 Focus Not Obscured):**
  - `html { scroll-padding-top: var(--scroll-offset); scroll-behavior: smooth; }`
  - Every section target `<section id="..." style={{ scrollMarginTop: 'var(--scroll-offset)' }}>` guarantees anchor jumps and keyboard focus never hide behind the sticky header.
- **IntersectionObserver Scroll Spy:**
  - Observe only enabled, rendered section IDs (`['about', 'skills', 'projects', 'experience', 'education', 'workflow', 'contact']`).
  - Observer config: `rootMargin: '-20% 0px -65% 0px'`, `threshold: [0, 0.1]`.
  - When a section enters the active focal band, update `activeSectionId`; near the very top (`!isScrolled`), clear or set to `hero`.
- **Active Link Indicator:**
  - Active link receives `aria-current="location"`, `--color-primary` text color, and a restrained `2px` bottom underline animating smoothly via `transform: scaleX(0 → 1)` (`150ms`, `--ease-out-expo`).
- **Mobile Navigation (`< 768px`):**
  - Compact sticky top bar (`56px`) with display name and `44x44px` menu button (`aria-expanded`, `aria-controls="mobile-nav-drawer"`).
  - Tapping opens an accessible slide-over drawer listing only enabled sections with large touch targets (`>= 48px` height), active section highlight, `Escape` / backdrop dismiss, and auto-close on anchor click.

---

## 6. Section Reveals & Scroll-Linked Framing

- **One-Time Viewport Reveal (`ScrollReveal`):**
  - `IntersectionObserver` with `threshold: 0.12`, `rootMargin: '0px 0px -48px 0px'`, and **`once: true`** (unobserve immediately after reveal—never hide and replay large sections when scrolling back up).
  - Headings & intros: `opacity: 0 → 1`, `translateY: 14px → 0`, `520ms`, `--ease-out-expo`.
  - Project cards: short stagger (`65ms` per visible card in row, capped at `260ms` max delay) so cards feel choreographed without delaying interaction.
  - Project card hover: subtle image `scale(1 → 1.03)` inside `overflow: hidden` frame + `--shadow-card-hover` (`240ms`), with keyboard `:focus-within` parity.
- **Restrained Scroll-Linked Effect (Desktop `>= 1024px` + Motion Allowed Only):**
  - Hero portrait frame applies a gentle scroll-linked shift (`translateY: 0 → -18px`, `scale: 1 → 1.025`) as Hero exits the viewport, keeping typography 100% readable and stationary. Disabled completely on mobile/tablet and under `prefers-reduced-motion`.

---

## 7. `prefers-reduced-motion: reduce` Contract

When `prefers-reduced-motion: reduce` is active (checked via both CSS media query and `useReducedMotion()`):

| Feature | Default Motion Mode | Reduced-Motion Mode |
|---|---|---|
| `html` scroll behavior | `scroll-behavior: smooth` | `scroll-behavior: auto` (instant anchor jump) |
| Hero entrance | Staggered `560ms` fade + translate | Immediate visible render (`duration: 0ms`, no transform) |
| Sticky nav reveal | `280ms` opacity + surface transition | Instant crisp state switch (no translate/delay) |
| Section reveals & stagger | One-time `520ms` reveal + `65ms` stagger | Immediate visible render (`opacity: 1`, `transform: none`) |
| Hero scroll-linked framing | Subtle desktop-only parallax | Completely disabled |
| Card hover zoom & skeletons | Gentle `1.03` scale / subtle pulse | No zoom/pulse; clean border/color feedback only |
| Scroll spy & keyboard nav | Active | **100% preserved and functional** |

---

## 8. Hard Motion Bans & QA Verification

**Never allowed:**
- Scroll-jacking, wheel interception, or forced full-page scroll snapping.
- Forced horizontal scrolling on any viewport.
- Autoplaying video with sound.
- Blocking interaction until an animation finishes.
- Moving buttons/links away from pointer or keyboard focus.

**QA Checklist (Verified in Phase C & Phase F):**
1. Scrolling past ~20% of Hero smoothly reveals sticky nav with zero flicker and zero layout jump; scrolling back to top restores subdued Hero nav.
2. Clicking each nav item lands cleanly with the section heading fully visible below the sticky header.
3. Active nav indicator tracks accurately from top to bottom on desktop and mobile.
4. Toggling `prefers-reduced-motion: reduce` in DevTools keeps every section immediately visible and every link/modal/gallery 100% usable.
