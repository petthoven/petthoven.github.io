---
name: update-portfolio-style
description: Change the visual/art style (theme) of one member's portfolio without touching section structure or content. Use when the user asks to restyle, reskin, or re-theme a member page — e.g. "change minh-tran's portfolio to a cyberpunk style", "give linh-pham a minimal look", "make my page retro", "switch <member> back to the default theme".
---

# Update Portfolio Style

Reskin a single member portfolio under `/members/<slug>/` by creating or editing a
**theme CSS file** and pointing the member's `site.yaml` at it. Structure and content
are sacred; only the skin changes.

## Hard rules — never violate

1. **Never modify** `members/<slug>/styles/base.css` (structural CSS), any file in
   `members/<slug>/config/` **except** the single `theme:` line in `site.yaml`,
   `members/<slug>/index.html`, or anything in `members/<slug>/scripts/`.
2. **Only create/edit** `members/<slug>/styles/themes/<new-theme-name>.css`.
3. Never touch other members' folders, `/templates/`, the root `index.html`,
   `/styles/team-home.css`, or `reference-structure.md`.
4. Theme names are kebab-case (`retro-arcade`, `minimal-paper`, `cyberpunk-noir`).

## Procedure

1. **Resolve the member.** Map the name in the request to a folder under `/members/`
   (e.g. "Linh" → `members/linh-pham/`). If ambiguous or missing, ask the user.
2. **Author the theme.** Copy `members/<slug>/styles/themes/default.css` as the
   starting point and save it as `members/<slug>/styles/themes/<new-theme-name>.css`.
   Rework it for the requested art direction:
   - Redefine the `:root` **tokens** — fonts (`--font-display/body/mono`), surfaces
     (`--bg`, `--surface*`, `--border*`), text (`--text`, `--muted*`), brand
     (`--primary*`, `--accent-alt`, `--on-primary`, `--grad*`, `--title-grad*`),
     hero (`--hero-*`, `--particle-*`), geometry (`--radius*`, `--notch*`),
     effects (`--*-ring`, `--*-shadow`, `--*-glow`), and component fills
     (`--btn-*`, `--photo-*`, `--timeline-*`, `--contact-bg`).
   - Optionally restyle the decorative hooks `.px-a` … `.px-e` (hero flourishes)
     and `body::before/::after` ambience. Themes may add font `@import`s and
     size adjustments for display fonts (see `retro-arcade.css` for an example),
     but must not add layout/grid/spacing rules.
3. **Activate it.** In `members/<slug>/config/site.yaml`, change only the value of
   the `theme:` key to `"<new-theme-name>"`. Keep the field's comment intact.
4. **Validate.** Run the checks below; report the results. If any check fails,
   fix the theme (not the structure) or revert.

## Validation (mandatory after every restyle)

All required `data-section` blocks from `reference-structure.md` must still exist,
and no protected file may be modified. From the repo root:

```powershell
# 1) every required data-section still present in the member's index.html
$required = 'nav','hero','about','projects','experience','skills','contact','footer'
$html = Get-Content "members/<slug>/index.html" -Raw
$missing = $required | Where-Object { $html -notmatch ('data-section="' + $_ + '"') }
if ($missing) { throw "Missing data-section(s): $($missing -join ', ')" }

# 2) only the theme file (new/edited) and the site.yaml theme line changed
git status --porcelain members/<slug>/
# expected: styles/themes/<new-theme-name>.css and config/site.yaml only

# 3) site.yaml diff touches nothing but the theme value
git diff -- members/<slug>/config/site.yaml
# expected: a single-line change of `theme: "..."`

# 4) theme file contains no layout properties (spot check)
Select-String -Path "members/<slug>/styles/themes/<new-theme-name>.css" -Pattern 'display:\s*grid|grid-template|flex-direction|float:'
# expected: no matches. (position: fixed IS allowed, but only for full-viewport
# decorative overlays on body::before/::after, e.g. scanlines/ambient glows.)
```

(Equivalent bash: `grep -o 'data-section="[a-z-]*"' members/<slug>/index.html | sort -u`
and compare against the canonical list.)

## Demo

`members/linh-pham/` ships with the demo theme produced by this skill:
`styles/themes/retro-arcade.css` (neon CRT arcade skin), activated via
`theme: "retro-arcade"` in her `site.yaml`. Use it as the reference for how far a
theme may go (fonts, glows, scanlines, hero grid, sprite flourishes) while base.css,
configs, and HTML stay untouched.

## Example prompts this skill handles

- "Change minh-tran's portfolio to a cyberpunk style"
- "Give Linh's page a clean minimal light theme called `minimal-paper`"
- "Make the template example look like a retro terminal"  → applies to
  `/templates/member-portfolio/` **only if the user explicitly says the template**;
  default target is a member folder.
- "Switch linh-pham back to the default theme" → edit only `site.yaml` `theme: "default"`.
