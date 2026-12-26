# UI/UX DESIGN SPECIFICATION
## Creative Student Portfolio & Personal Portfolio CMS

**Version:** 2.0  
**Document type:** UI/UX Design Specification + Frontend Implementation Guidelines  
**Product:** Portfolio website for one Multimedia Communication student  
**Primary audience:** Recruiters, clients, collaborators and visitors  
**Owner:** One student (single-owner MVP)  

---

# 1. DESIGN OBJECTIVE

Build a visually distinctive, professional and media-first personal portfolio for a Multimedia Communication student. The public website must communicate the owner's creative identity through strong typography, high-quality imagery, video previews, project storytelling and deliberate visual hierarchy.

The product is not a static landing page. It includes a private management dashboard so the owner can update profile information, skills, projects, images, videos, social links, page sections, themes and selected layout variants without editing source code.

The visual quality of the public portfolio is the highest design priority. The dashboard must be clear and efficient, but should not dictate or constrain the visual style of the public website.

## 1.1 Product principles

1. **Media-first:** Images and video are first-class portfolio content, not decorative afterthoughts.
2. **Editorial art direction:** Layout, typography, spacing and imagery should feel intentionally art-directed.
3. **Content-driven:** The UI must adapt gracefully when the owner adds, removes or reorders content.
4. **Reusable but not repetitive:** Components share design tokens and behavior, but sections should not all look like identical cards.
5. **Editable without code:** All owner-editable content and presentation settings must be manageable in the dashboard.
6. **Responsive by design:** Desktop, tablet and mobile layouts must be designed deliberately, not merely shrunk.
7. **Accessible and performant:** Motion, media loading, contrast and keyboard use must be considered.

---

# 2. DESIGN DIRECTION

## 2.1 Selected visual direction

**Primary direction: Editorial Creative Portfolio with Soft Modern Minimalism.**

Combine:
- Editorial typography and clear typographic hierarchy.
- Warm off-white / cream backgrounds.
- Deep charcoal text.
- Teal / emerald accent color.
- Large portrait and project media.
- Subtle borders, soft shadows and restrained rounded corners.
- Asymmetric or editorial grid layouts where appropriate.
- Small uppercase category labels and concise supporting copy.
- Restrained motion and micro-interactions.

The provided reference images are the main visual direction:
- Hero: oversized name, short positioning statement, portrait presented in a framed media panel, small floating labels and clear calls to action.
- Projects: three-column media-led project cards, large preview image/video, category label, project title, concise description, role and external project link.
- The project section uses a pale green-tinted surface, soft border, rounded media frame and teal text accents.

Do not reproduce the reference pixel-for-pixel. Use it as an art-direction reference and create a coherent original design.

## 2.2 Visual character

The website should feel:
- Creative, confident and contemporary.
- Professional enough for recruiters and clients.
- Personal rather than corporate.
- Rich in media without looking cluttered.
- Calm and readable despite large typography and imagery.

Avoid:
- Generic SaaS landing-page patterns.
- Default Bootstrap-like layouts.
- Repeating the same card component in every section.
- Excessive gradients, glassmorphism, shadows or pill-shaped elements.
- Random animation on every element.
- Tiny low-contrast text.
- Empty placeholder blocks that look unfinished.
- Overly decorative UI that competes with project work.

## 2.3 Design tokens

Create centralized tokens using CSS variables or the framework's equivalent.

Suggested initial palette (all values are starting points; validate contrast):
- `--color-bg`: warm off-white, e.g. `#F6F7F3`
- `--color-surface`: white / pale neutral
- `--color-surface-soft`: pale mint, e.g. `#E8F3ED`
- `--color-text`: deep charcoal, e.g. `#202B28`
- `--color-text-muted`: muted gray-green, e.g. `#68756F`
- `--color-primary`: teal / emerald, e.g. `#278574`
- `--color-primary-hover`: deeper teal
- `--color-border`: subtle neutral green-gray
- `--color-accent-warm`: restrained warm coral for occasional micro accents

Requirements:
- Do not scatter literal color values across components.
- Provide at least four theme presets: `Editorial Mint` (default), `Cinematic Dark`, `Warm Neutral`, `Bold Creative`.
- Allow owner customization of background, surface, primary, heading, body text, muted text and border colors.
- Theme changes must update all relevant components consistently.
- Maintain accessible contrast; warn the owner if a chosen combination is difficult to read.

## 2.4 Typography

Use a deliberate font pairing:
- Display / headings: a modern expressive sans-serif with strong weight and Vietnamese diacritic support.
- Body: highly readable sans-serif with Vietnamese diacritic support.
- Optional editorial serif may be used sparingly for selected accents, not as the default body font.

Typography rules:
- Hero name is the strongest typographic element.
- Section headings should be visually distinct but not compete with the hero.
- Body copy should be comfortable to read.
- Category labels may use uppercase, letter spacing and smaller sizes.
- Avoid using too many font families or weights.
- Verify Vietnamese accents render correctly at all weights.

---

# 3. PAGE INFORMATION ARCHITECTURE

The public portfolio contains the following configurable sections:

1. Header / Navigation
2. Hero / Introduction
3. About
4. Skills
5. Featured Projects
6. All Projects / Project Categories (optional)
7. Experience
8. Education
9. Workflow / Creative Process
10. Awards / Certificates (optional)
11. Contact
12. Footer

The owner can:
- Enable or disable supported sections.
- Edit section title, subtitle and introductory copy.
- Reorder sections within supported page regions.
- Select a supported layout variant for selected sections.
- Preview changes before publishing.

A section with no published content should either be hidden or show a deliberate empty state in preview. Do not expose awkward empty sections on the public website.

---

# 4. SECTION DESIGN REQUIREMENTS

## 4.1 Header / Navigation

Content:
- Logo mark or initials.
- Owner display name.
- Anchor links to enabled sections.
- Contact CTA.
- Optional admin entry should not be prominent on the public page.

Behavior:
- Sticky or fixed navigation may be used if it does not obstruct content.
- Active section state should be subtle.
- Mobile navigation must be usable by touch and keyboard.
- Smooth scrolling should respect reduced-motion preferences.

## 4.2 Hero / Introduction

Required content:
- Eyebrow label such as `PERSONAL PORTFOLIO` and discipline label.
- Owner name.
- Short professional positioning statement.
- Portrait / profile image.
- Primary CTA (e.g. Explore Projects).
- Secondary CTA (e.g. Contact Me).
- Career direction / desired professional path (can be displayed as a small role label or positioning line).
- Optional study year, university, major or availability details.
- Optional floating labels such as `Video Editor`, `Photographer`, `Open to Connect`.

Layout:
- Desktop: two-column editorial composition; text on one side and portrait/media panel on the other.
- Mobile: stacked composition with readable heading and correctly cropped portrait.
- The portrait panel may use a subtle rotation, frame or floating metadata, but must remain accessible and not overlap important content.

Owner-editable:
- Eyebrow, name, headline, description, portrait, CTA labels/links, metadata chips and floating labels.
- Image focal point / object position where feasible.

## 4.3 About

Content:
- Short and long biography.
- Personal approach or creative philosophy.
- Career direction / desired professional path (required profile capability; owner-editable free text).
- Optional supporting image.
- Optional quick facts.

Career direction examples may include Video Editor, Film Director, Cinematographer, Motion Graphics Designer, Multimedia Designer or Content Creator. These are suggestions only; the owner must be able to enter a custom direction. Do not hardcode a closed list or infer a direction from the owner's skills. Keep career direction distinct from the headline/job title: the headline is a short public positioning statement, while career direction describes the path the student wants to pursue.

Layout variants:
- Text + portrait.
- Editorial text block.
- Split layout with facts.

## 4.4 Skills

Each skill:
- Name.
- Category.
- Optional proficiency label (avoid implying false precision).
- Optional short description.
- Optional icon or image.
- Display order.
- Published / hidden state.

Suggested categories:
- Video Editing.
- Filming / Production.
- Photography.
- Graphic Design.
- Motion Graphics.
- Audio / Post-production.
- Creative & Collaboration Tools.
- Soft Skills.

Display variants:
- Compact skill list.
- Categorized groups.
- Icon-and-label grid.
- Featured skills with short descriptions.

Do not force progress bars or percentage ratings. If proficiency is shown, prefer clear labels such as Beginner, Intermediate, Advanced, or owner-authored descriptions. Do not invent skill levels.

## 4.5 Featured Projects / Project Gallery

This is a core section and must receive special visual attention.

### Project card content

Each project may contain:
- Project title.
- Short summary.
- Category / project type.
- Owner's role (e.g. Director, Editor, Camera, Photographer, Designer).
- Collaboration context (individual, student team, client / brand collaboration).
- Cover image.
- Video preview or video thumbnail.
- Multiple media assets / gallery.
- External destination (Google Drive, YouTube, Vimeo, Behance, website, etc.).
- Project date or period (optional).
- Tools / software used (optional).
- Featured flag.
- Publication status.
- Display order.

### Media behavior

A project media area can display:
1. Image cover.
2. Video thumbnail with play affordance.
3. Embedded video player when a supported provider is selected.
4. A gallery / carousel when multiple images are attached.
5. A fallback cover when a video cannot be embedded.

Media requirements:
- Support image formats: JPEG, JPG, PNG, WebP, and optionally AVIF where supported.
- Support video links from approved providers such as YouTube and Vimeo.
- Support direct video upload only if hosting, file size, storage and transcoding constraints are explicitly handled.
- Do not assume that a Google Drive share link is directly embeddable. Treat it as an external link unless embedding is verified.
- External media links must open safely and clearly.
- Show a poster / thumbnail before video playback.
- Do not autoplay video with sound.
- Lazy-load media below the fold.
- Provide meaningful alt text for images.
- Provide captions or project context where useful.
- Handle unavailable / deleted external media gracefully.

### Project card layout

Desktop reference:
- Three-column grid for wide screens when cards remain readable.
- Two columns for medium screens.
- One column for narrow screens.
- Media aspect ratio should be consistent within a selected layout (e.g. 16:9), unless a template intentionally uses a different ratio.
- Media should be prominent; text should not be squeezed.
- Use a subtle border, restrained radius and soft surface tint.
- Project category label should be small uppercase or otherwise visually secondary.
- Project title should be prominent.
- Description should be concise.
- Role and collaboration type should be easy to scan.
- External link should have a clear label, e.g. `Watch project`, `View on Google Drive`, `View case study`.

The reference screenshot demonstrates:
- A media-first card.
- Large video/image preview.
- Play button overlay for video.
- Category / role label.
- Project title.
- Short description.
- Role metadata.
- External project link.

Do not make every project card identical if the selected template supports featured / standard variants. A featured project may span more columns or use a larger media presentation.

### Project detail

A project can open:
- A dedicated `/projects/:slug` page, or
- An accessible modal / drawer if the chosen design supports it.

Project detail may include:
- Hero media.
- Project overview.
- Role and responsibilities.
- Team / collaboration context.
- Process and challenges.
- Gallery / video.
- Tools used.
- External link.

Do not invent project details. Render only data entered by the owner.

## 4.6 Experience and Education

Use an editorial timeline or compact structured layout.
Each entry may include:
- Role / qualification.
- Organization / school.
- Start and end dates.
- Description.
- Achievement.
- Optional logo or image.
- Visibility and order.

Avoid overly dense timelines on mobile.

## 4.7 Workflow / Creative Process

Allow owner-defined steps such as:
- Research.
- Concept.
- Pre-production.
- Production.
- Post-production.
- Delivery.

Each step:
- Title.
- Description.
- Optional icon / image.
- Order.
- Visibility.

The examples above are sample content only and must not be inserted as facts about the owner unless edited/approved.

## 4.8 Contact

Content:
- Contact heading and supporting message.
- Email.
- Optional phone.
- Social links.
- Optional contact CTA.

Use clear link labels and accessible icons. Do not expose private contact details unless the owner explicitly publishes them.

---

# 5. MEDIA ASSET SYSTEM

Media management is a first-class feature, not a basic file input.

## 5.1 Asset types

- Profile portrait.
- Hero background / supporting image.
- Project cover.
- Project video thumbnail / poster.
- Project gallery image.
- Experience / education image (optional).
- Skill icon (optional).

## 5.2 Asset metadata

For each asset, store:
- Asset identifier.
- File or provider URL.
- Asset type (image, video, external media).
- Original filename (where applicable).
- MIME type.
- File size (where applicable).
- Width and height for images.
- Alt text.
- Caption (optional).
- Focal point / crop position (optional).
- Upload / creation timestamp.
- Owner association.

## 5.3 Upload and validation

- Validate file type using MIME and file signature where practical, not filename alone.
- Enforce configurable file-size limits.
- Generate safe unique filenames.
- Never trust client-provided file paths.
- Prevent executable files from being served as media.
- Show upload progress and clear success / error states.
- Allow replacing an asset without breaking the content record.
- Warn before deleting an asset referenced by a published project.
- Generate optimized thumbnails / responsive variants if the storage pipeline supports it.

## 5.4 Video support

Preferred MVP approach:
- Accept YouTube and Vimeo URLs.
- Store provider and video identifier after validating the URL.
- Use a thumbnail / poster and load the player only after user interaction or when appropriate.
- Provide an external fallback link.

Optional later phase:
- Direct video uploads to object storage with size limits and a processing pipeline.
- Do not implement direct video hosting without deciding storage cost, bandwidth, file-size policy, transcoding and delivery.

## 5.5 Gallery behavior

- Support multiple images per project.
- Owner can add, remove and reorder images.
- Public gallery can use grid, carousel or stacked editorial presentation depending on template.
- Include keyboard-accessible previous / next controls if a carousel is used.
- Do not make essential project information available only through hover.

---

# 6. TEMPLATE AND COMPONENT VARIANTS

Templates are curated page compositions, not arbitrary drag-and-drop builders.

Provide three polished templates for MVP:

1. **Editorial Mint:** Main default. Cream / mint / teal, bold typography, portrait frame and editorial project cards.
2. **Cinematic Dark:** Dark surfaces, cinematic media, restrained accent color and immersive project presentation.
3. **Creative Grid:** Asymmetric project layouts, stronger color accents and more experimental composition.

A template defines:
- Section composition.
- Layout rules.
- Component variants.
- Typography scale.
- Media ratios.
- Spacing rhythm.
- Motion style.

A theme defines:
- Color tokens and optional typography choices.

Keep template and theme separate. The owner should be able to change colors without unexpectedly changing the overall page structure.

## 6.1 Component variants

Create reusable components with explicit variants:
- `Hero`: split / centered / editorial.
- `ProjectGallery`: three-column / two-column / featured-plus-grid / horizontal.
- `ProjectCard`: standard / featured / compact.
- `Skills`: categorized / icon-grid / list.
- `Experience`: timeline / cards.
- `Contact`: split / centered.
- `SectionHeading`: left-aligned / split-intro.

Only expose variants that are fully designed and tested. Do not expose unfinished layout switches.

## 6.2 Component behavior

- Components must consume structured content data, not hardcoded owner details.
- Components must have loading, empty and error states where relevant.
- Components must support long Vietnamese titles and descriptions.
- Components must not break when optional fields are absent.
- Reordering must preserve content associations.
- Use semantic HTML and accessible interaction patterns.

---

# 7. OWNER DASHBOARD UI

The dashboard is a practical content editor, not the visual centerpiece of the product.

Navigation:
- Overview.
- Profile (including career direction / desired professional path).
- Skills.
- Projects.
- Experience.
- Education.
- Workflow.
- Media Library.
- Appearance.
- Settings.

Dashboard requirements:
- Consistent form layout and labels.
- Clear Save / Cancel actions.
- Draft and Published status.
- Confirmation for destructive actions.
- Image preview and replacement.
- Video URL validation and preview where possible.
- Drag-and-drop ordering only where it materially improves the workflow; provide keyboard-accessible alternatives.
- Responsive layout for mobile editing.

## 7.1 Project editor

The project editor should include:
- Basic information.
- Role and collaboration type.
- Cover image.
- Video / external media.
- Gallery manager.
- Project description.
- External links.
- Featured and publication status.
- Preview.

Use separate form groups or tabs if the form becomes long. Do not put every field into one overwhelming form.

## 7.2 Appearance editor

The owner can:
- Select one of the three templates.
- Select a theme preset.
- Customize supported color tokens.
- Select supported section layout variants.
- Toggle sections.
- Reorder sections.
- Preview desktop and mobile.
- Reset to template defaults.

Show a warning when a custom color combination has poor contrast.

---

# 8. INTERACTION AND MOTION

Use motion to communicate state and improve perceived quality.

Allowed examples:
- Subtle fade / rise on section entry.
- Gentle image reveal.
- Hover lift or image zoom on project cards.
- Underline / color transitions on links.
- Smooth but restrained navigation.
- Small play-button interaction on video thumbnails.

Rules:
- Keep animations short and purposeful.
- Avoid scroll-jacking.
- Avoid autoplaying media with sound.
- Respect `prefers-reduced-motion`.
- Ensure all hover interactions have touch / keyboard equivalents.
- Do not hide critical information behind hover.

## 8.1 Scroll-led portfolio experience (required)

The public Portfolio must feel like a continuous visual story rather than a set of static blocks. Scrolling should progressively reveal content and transition the navigation into view.

### Initial state / Hero

- On initial page load, prioritize the Hero composition.
- The navigation may appear as a minimal transparent header, or remain visually subdued over the Hero.
- Do not let a large opaque navigation bar compete with the Hero headline and portrait.
- The Hero should enter with a restrained sequence: eyebrow/label, name/headline, supporting copy and CTA, then portrait/media panel. Keep the sequence quick; do not delay access to content.
- Avoid a long intro animation, loading screen or forced cinematic preloader.

### Navigation reveal and sticky transition

Required behavior:
1. At the top of the page, show either a minimal transparent navigation or a compact brand mark only.
2. As the user scrolls beyond the Hero's initial visual area (use a threshold around 15–25% of the Hero height or a sentinel near the Hero bottom), reveal the full navigation smoothly.
3. The revealed navigation transitions to a compact sticky header with a solid or lightly translucent surface, subtle border/shadow and readable contrast.
4. The transition should animate opacity, vertical position and background/surface treatment; avoid large layout jumps.
5. The header must not cover section headings after anchor navigation. Apply an appropriate `scroll-margin-top` to section targets.
6. On scroll back to the top, transition back to the initial Hero navigation state.
7. Do not repeatedly flicker around the threshold. Use a stable sentinel / hysteresis or a small threshold buffer.

### Navigation content and behavior

- Include links only for enabled and visible sections.
- Suggested items: Giới thiệu, Kỹ năng, Dự án, Trải nghiệm, Quy trình, Liên hệ.
- The active navigation item must update as the viewer moves through sections (scroll spy).
- Use an `IntersectionObserver` or equivalent efficient mechanism to identify the current section.
- Clicking a navigation item scrolls smoothly to its section.
- The active item changes with a restrained underline, color or indicator transition.
- The contact CTA may remain visually distinct but must not overpower section links.
- On mobile, use a compact menu or horizontally scrollable navigation only if usability remains clear. Prefer a touch-friendly menu when links do not fit.
- Support keyboard navigation, visible focus and an accessible current-section indication such as `aria-current`.

### Section reveal

- Each section may reveal its heading, intro and primary media as it enters the viewport.
- Use a restrained stagger for closely related elements, not for every individual text node.
- Use image masks, clip-path reveals or subtle directional movement selectively.
- Project cards may reveal in a small stagger; avoid making the user wait for the final card.
- Once an element has revealed, it should generally remain visible. Do not repeatedly hide and replay large animations while scrolling up and down.
- Avoid animating large blocks in ways that cause layout shift.

### Scroll-driven visual transitions

Use sparingly for the most important moments:
- Hero portrait can subtly scale or shift as the Hero leaves the viewport.
- Hero typography can reduce slightly or fade as the next section approaches, provided it remains readable.
- The navigation can transition from transparent to solid/compact.
- A featured project image may have a gentle parallax or masked reveal.

Do not:
- Lock the scroll position.
- hijack the mouse wheel or touch scrolling.
- force horizontal scrolling for the whole page.
- use scroll snapping on every section.
- make the user wait for an animation to finish before interacting.
- create animation that causes text or controls to move away from the pointer/focus.

## 8.2 Suggested implementation approach

- Prefer CSS transitions and transforms for simple reveal and header transitions.
- Use `IntersectionObserver` for section visibility and scroll spy.
- Use Motion / Framer Motion only where a coordinated timeline or scroll-linked animation genuinely improves the experience.
- If using a library, isolate animation logic into reusable components/hooks such as `ScrollReveal`, `useActiveSection` and `useScrolledHeader`.
- Do not add multiple animation libraries that overlap in capability.
- Keep animation state separate from content state.
- Use `transform` and `opacity` where possible; avoid animating layout-heavy properties such as `top`, `height` or large blur filters continuously.
- Test performance on mid-range mobile devices.
- Respect `prefers-reduced-motion: reduce`: disable parallax, large transforms, stagger delays and smooth scrolling; preserve immediate visibility and navigation functionality.

## 8.3 Motion tokens

Define centralized motion tokens rather than scattering arbitrary durations:
- Quick interaction: approximately 120–180 ms.
- Standard UI transition: approximately 180–280 ms.
- Section reveal: approximately 350–650 ms.
- Stagger interval: approximately 50–100 ms.
- Easing: use a consistent ease-out or a restrained custom cubic-bezier.
These are starting ranges, not a requirement to animate every element.

## 8.4 Acceptance criteria for motion

- The full navigation appears after the viewer scrolls beyond the Hero threshold.
- The navigation changes smoothly into a sticky compact state without a visible layout jump.
- The current section is reflected in the navigation while scrolling.
- Clicking a navigation item smoothly moves to the correct section when reduced motion is not enabled.
- Section reveal effects are subtle and do not obscure text.
- The page remains fully usable with reduced motion enabled.
- No scroll-jacking, forced horizontal scroll or autoplaying video with sound is present.

# 9. RESPONSIVE DESIGN

Design and test at these representative widths:
- Mobile: 360–430 px.
- Tablet: 768–1024 px.
- Desktop: 1280–1440 px.
- Wide desktop: 1600 px and above.

Requirements:
- No horizontal overflow.
- Hero content stacks cleanly on mobile.
- Project grid changes from three columns to two and then one.
- Media keeps a deliberate aspect ratio and crop.
- Navigation becomes a mobile menu.
- Buttons remain touch-friendly.
- Text remains readable without excessive line length.
- Dashboard forms and media previews fit narrow screens.

---

# 10. ACCESSIBILITY AND QUALITY

- Use semantic headings in a logical order.
- Provide alt text for meaningful images.
- Decorative images should not create redundant screen-reader output.
- Ensure visible keyboard focus.
- Ensure controls have accessible names.
- Maintain sufficient text and control contrast.
- Do not rely on color alone to communicate status.
- Provide captions or labels for media where appropriate.
- Respect reduced-motion preferences.
- Make video controls keyboard accessible.

---

# 11. PERFORMANCE

- Lazy-load below-the-fold images and video players.
- Use responsive image sizes.
- Prefer optimized WebP / AVIF when supported.
- Avoid loading full video files just to show a project card.
- Use thumbnails / poster images for video previews.
- Reserve media dimensions to reduce layout shift.
- Avoid excessive animation libraries and large dependencies.
- Use caching and CDN/object storage where appropriate.

---

# 12. DESIGN RESEARCH AND REFERENCE SOURCES

The AI coding agent should consult these resources as design references and implementation libraries, not copy them blindly:

## Design systems and component libraries
- shadcn/ui: https://ui.shadcn.com/
- Radix UI: https://www.radix-ui.com/primitives
- Tailwind CSS: https://tailwindcss.com/
- Material Design 3: https://m3.material.io/

## Creative component inspiration
- Magic UI: https://magicui.design/
- Aceternity UI: https://ui.aceternity.com/
- React Bits: https://www.reactbits.dev/
- HyperUI: https://www.hyperui.dev/
- Uiverse: https://uiverse.io/

## Design inspiration and references
- Awwwards: https://www.awwwards.com/
- Godly: https://godly.website/
- Minimal Gallery: https://minimal.gallery/
- Land-book: https://land-book.com/
- Behance: https://www.behance.net/
- Dribbble: https://dribbble.com/

## AI-assisted design and prompt workflows
- v0: https://v0.dev/
- UI UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

The agent must verify current installation instructions, license and compatibility before adopting any library. Prefer accessible, maintained components and avoid adding dependencies solely for decoration.

---

# 13. AI DESIGN WORKFLOW AND QUALITY GATES

The coding agent must not jump directly from the SRS to a fully coded website.

## Gate 1: Inspect project and tools
- Inspect the existing repository and framework.
- Identify available UI/UX skills.
- Read the SRS and this design specification.
- Do not overwrite existing work without inspection.

## Gate 2: Produce design proposal
Create:
- `docs/DESIGN_DIRECTION.md`
- `docs/DESIGN_TOKENS.md`
- `docs/COMPONENT_INVENTORY.md`
- `docs/MEDIA_HANDLING.md`

Include:
- Selected design direction and rationale.
- Color and typography system.
- Section-by-section layout plan.
- Component variants.
- Media behavior.
- Responsive rules.

## Gate 3: Build visual prototype
Implement the public Portfolio with realistic sample content and media placeholders / licensed sample assets. The prototype must demonstrate:
- Hero.
- Skills.
- Project cards with image and video states.
- Project detail or gallery.
- Experience / education.
- Contact.

Do not build the entire dashboard before the public visual direction is approved.

## Gate 4: Visual review
Capture screenshots at mobile, tablet and desktop sizes. Evaluate:
- Visual hierarchy.
- Spacing consistency.
- Image quality and cropping.
- Project media prominence.
- Typography and Vietnamese text rendering.
- Responsive behavior.
- Empty and long-content states.

Fix issues before continuing.

## Gate 5: Dashboard and data integration
Implement content management and connect components to real API data. Keep the presentation layer separate from data access.

## Gate 6: Final quality check
Verify:
- Every editable field can be changed through the dashboard.
- Image and video behavior works.
- Draft content is not public.
- Theme and template settings persist.
- Responsive layouts remain correct.
- No broken media links.
- No console errors or inaccessible controls.

---

# 14. ACCEPTANCE CRITERIA

The UI/UX implementation is accepted when:

1. The public Portfolio has a distinct and coherent creative identity.
2. The default visual direction follows Editorial Creative Portfolio with Soft Modern Minimalism.
3. Hero, project gallery and media presentation receive the highest visual attention.
4. Project cards support image covers, video thumbnails, play affordances and external links.
5. A project can contain multiple gallery assets.
6. Video is not downloaded or autoplayed as a full file merely to render a card.
7. The owner can manage media through the dashboard.
8. The owner can select among three complete templates.
9. The owner can select theme presets and customize supported colors.
10. Content and presentation configuration are stored separately.
11. The UI adapts to mobile, tablet and desktop.
12. The design does not rely on generic repeated cards or default component-library styling.
13. Missing optional content does not break the layout.
14. All sample content is clearly replaceable and does not imply false personal achievements.
15. The agent documents any feature that is deferred or not implemented.
16. Owner can edit a free-text career direction independently from the headline and skills.
17. The public Hero/About area displays the career direction only when the owner chooses to publish it.
18. Scroll-triggered navigation reveal, active-section tracking and reduced-motion behavior meet Section 8.

---

# 15. FINAL INSTRUCTION TO THE AI AGENT

Act as a senior product designer, art director and frontend engineer.

Your responsibility is not merely to produce a functioning page. You must create a polished creative portfolio experience that communicates the student's professional identity and showcases their work effectively.

Use the supplied screenshots as visual references, especially:
- The oversized editorial hero typography and framed portrait.
- The media-first featured project grid.
- The pale mint surfaces, teal accents and restrained rounded corners.
- The video thumbnail with a centered play affordance.
- The project metadata hierarchy: category, title, description, role and external link.

Treat images, videos and galleries as core product capabilities.

Do not blindly copy reference websites. Do not invent content. Do not sacrifice usability for visual effects.

Before large-scale implementation, produce the design proposal and a working visual prototype. Review screenshots and refine the design before proceeding to the complete system.
