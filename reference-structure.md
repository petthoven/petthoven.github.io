# Reference Structure — petthoven.github.io

> Phase 0 analysis of the reference portfolio (`https://github.com/petthoven/petthoven.github.io`,
> commit `526ccf3 "Initial pfl static page"`). The reference is a **single-file static page**:
> one `index.html` (~46 KB) with all CSS in a `<style>` block and all JS in a `<script>` block,
> plus a flat `assets/` folder (avatar photo, project poster PNGs, gameplay MP4s).

## 1. File tree of the reference

```
/
  index.html              # everything: markup + inline CSS + inline JS
  README.md               # one-liner
  assets/
    Avatar.jpeg           # hero portrait
    zombiefire3d.png      # project poster (one per project)
    zombiefire3d_web.mp4  # project gameplay clip (one per project)
    deadtarget.png / deadtarget_web.mp4
    buildblockcraft.png / buildblockcraft_web.mp4
```

## 2. Required sections (as actually found, in page order)

| # | Section | `id` | Key inner blocks |
|---|---------|------|------------------|
| — | **Nav** (fixed header) | `nav` | logo mark + name, anchor links (About / Projects / Experience / Skills), mail CTA button, mobile burger |
| — | **Hero** | `top` | availability tag-pill, `h1` name (gradient span), role line, tagline paragraph, meta row (location + email), CTA buttons (primary + ghost), stats row (3 × number/label), portrait photo card with caption chip, decorative canvas + floating pixel sprites |
| 01 | **About** | `about` | section head (index + title), 2-col grid: rich paragraphs (with `<strong>` highlights) + "focus card" of area chips (one chip can be highlighted "hot") |
| 02 | **Projects** | `projects` | section head + sub, vertical list of `article.project` cards: media pane (poster/video + badge + play button), body pane (type line, title, description, stat pairs, feature bullet list, "my role" box with tag chips, store/link buttons) |
| 03 | **Experience & Education** | `experience` | 2-col grid: left = vertical timeline (`.tl-item`: period, role `h4`, place, description), right = education/extra cards (`.edu-card`: period, school, badge) |
| 04 | **Skills** | `skills` | 2×2 grid of `.skill-card`: emoji icon + group title `h4` + pill chips |
| 05 | **Contact** | `contact` | single centered `.contact-card`: index, big heading, message paragraph, one email CTA button |
| — | **Footer** | — | © year (JS-filled) + name, quick links (Projects / Experience / Email) |

Numbered `sec-index` labels (`01 / About` … `05 / Contact`) precede each section title.

## 3. HTML tag / class conventions

- Semantic wrappers: `header.nav`, `section`, `article.project`, `footer`. One `.wrap`
  (max-width `--maxw: 1120px`, 24px side padding) container per section.
- Section header pattern: `.sec-head > .sec-index` (mono, uppercase, `01 / Name`) + `h2.sec-title`
  + optional `p.sec-sub`.
- Chip/pill pattern reused everywhere: `.area-chip`, `.pill`, `.tags span`, `.tagpill` — small
  notched rectangles with 1.5–2px box-shadow "borders".
- Buttons: `.btn.btn-primary` / `.btn.btn-ghost`; store links: `.store-btn` (icon + two-line label).
- Scroll-reveal animation applied by putting class `.reveal` on blocks; JS adds `.in`.
- Headings use the display font; body uses the body font; accents use a mono font (`.mono`, `.sec-index`, `.period`).

## 4. CSS variables / theme tokens (from `:root`)

| Token group | Variables |
|-------------|-----------|
| Surfaces | `--bg`, `--bg-2`, `--surface`, `--surface-2` |
| Borders | `--border`, `--border-strong` |
| Text | `--text`, `--muted`, `--muted-2`, `--accent` |
| Brand colors | `--primary` (#f36a22 VNG orange), `--primary-2`, `--primary-deep`, `--cyan`, `--purple`, `--red`, `--gold` |
| Gradients | `--grad`, `--grad-soft`, `--hero-bg` (radial) |
| Effects | `--shadow`, `--glow` |
| Geometry | `--radius`, `--maxw`, `--notch` / `--notch-sm` (clip-path polygons giving the "pixel-notched corner" look) |

Fonts (Google Fonts): **Pixelify Sans** (display/headings/buttons), **Be Vietnam Pro** (body),
**VT323** (mono accents). The retro/pixel identity comes from: notched clip-paths instead of
border-radius, hard multi-layer `text-shadow` on headings, box-shadow rings instead of borders,
and floating pixel-art decorations (coin, block, heart drawn with box-shadow pixels, SVG sparkles).

## 5. JS behaviors (inline `<script>`)

1. **Footer year** — fills `#year` with the current year.
2. **Nav scrolled state** — toggles `.scrolled` on the header when `scrollY > 30` (adds border + darker backdrop).
3. **Mobile menu** — burger toggles `.open` on the header; clicking any nav link closes it.
4. **Scroll reveal** — `IntersectionObserver` (threshold 0.12) adds `.in` to `.reveal` elements once, then unobserves.
5. **Project video play** — clicking `.play-btn` swaps poster → playing `<video controls>` and hides overlays.
6. **Hero canvas** — `requestAnimationFrame` particle field: ~56 drifting square "pixel" particles with proximity-connecting lines, DPI-aware, reinitialized on resize.

Also: `html { scroll-behavior: smooth; scroll-padding-top: 84px; }` for anchor nav, and a
`@media (max-width: 900px)` breakpoint collapsing all grids to single-column plus the burger menu.

## 6. What the template system (this repo) keeps vs. changes

**Kept:** the section set and order (hero → about → projects → experience → skills → contact),
the section-header pattern, chip/pill/timeline/card patterns, the token-driven theming, and JS
behaviors 1–4 & 6.

**Changed:** everything is split into `data-section="<name>"` blocks whose text content is loaded
from commented YAML/CSV config files at runtime; CSS is split into structural `base.css` +
swappable `styles/themes/<name>.css` skins; project media uses flat
`assets/projects-cover/<project-slug>.jpg` images instead of hand-placed video/poster pairs.

**Canonical `data-section` list** (validation target for the art-style skill):
`nav`, `hero`, `about`, `projects`, `experience`, `skills`, `contact`, `footer`.
