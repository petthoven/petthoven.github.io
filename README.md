# petthoven.github.io — Team Portfolio Monorepo

A static, build-step-free GitHub Pages site: one **team home page** (member card grid)
plus fully self-contained **member portfolio pages**, all driven by commented YAML/CSV
config files. Structure is separated from art style, so each member's page can be
reskinned by swapping a single theme CSS file.

```
/
  index.html                     # team home — renders cards from /team-config/team.yaml
  /team-config/team.yaml         # team name, description, member registry
  /members/<member-slug>/        # one self-contained portfolio per member
  /templates/member-portfolio/   # the template — a complete, viewable example member
  /shared-assets/                # team logo & assets shared across the site
  /styles/team-home.css          # home page styling
  /scripts/team-home.js          # home page renderer
  /.claude/skills/update-portfolio-style/   # Claude Skill: reskin a member page
  reference-structure.md         # analysis of the original reference portfolio
```

**Local preview:** config files are loaded with `fetch()`, so serve over HTTP —
`python -m http.server 8000` from the repo root, then open
`http://localhost:8000/` (home) or `http://localhost:8000/members/minh-tran/`.
Opening `index.html` via `file://` will show a config-load error by design.

---

## Adding a New Member Portfolio

1. **Copy the template** into a new kebab-case folder:

   ```powershell
   Copy-Item templates/member-portfolio members/<new-slug> -Recurse
   ```

   The copy already renders as a complete example portfolio ("Jamie Codewell") —
   every file shows realistic placeholder data you simply overwrite.

2. **Edit the YAML configs** in `members/<new-slug>/config/` (every field carries a
   `#` comment explaining format and expected values):
   - `site.yaml` — name, title, role, tagline, email, location, photo path, hero
     stats, social links, and the active `theme:`.
   - `about.yaml` — about heading, paragraphs (`**bold**` supported), focus-area chips.
   - `skills.yaml` — skill groups (emoji or image icon + pill list).
   - `contact.yaml` — contact heading, message, CTA email, footer credit.

3. **Edit the CSVs** in `members/<new-slug>/config/` (column docs live next to each
   file in `experience.csv.md` / `projects.csv.md`; `#` lines are ignored):
   - `experience.csv` — one row per job, newest first
     (`company,role,location,start_date,end_date,description,logo_file`).
   - `projects.csv` — one row per project
     (`project_slug,title,short_description,tech_stack,project_url,repo_url,start_date,end_date,featured`).

4. **Add images**:
   - Portrait → `members/<new-slug>/assets/about/portrait.jpg` (4:5, ≥600px wide).
   - Company logos → `members/<new-slug>/assets/experience/logos/<logo_file>`.
   - **Project covers (flat, mandatory)** → `members/<new-slug>/assets/projects-cover/<project_slug>.jpg`
     — one per `projects.csv` row, filename exactly equal to the slug (800×450 recommended).

5. **Register the member** in `/team-config/team.yaml` by appending to `members:`:

   ```yaml
   - slug: "<new-slug>"          # must match the folder name
     name: "Full Name"
     role: "One-line role"
     blurb: "One-sentence hook shown on the card."
   ```

6. Preview locally, then commit and push — GitHub Pages serves the folder as
   `https://<org>.github.io/members/<new-slug>/`.

---

## Using the Art Style Update Skill

The repo ships a Claude Skill at `.claude/skills/update-portfolio-style/` for changing
the **visual style of one member's page** without touching structure or content.

**How to invoke:** open Claude Code in this repo and ask in natural language:

> Change **minh-tran**'s portfolio to a **cyberpunk** style — dark, neon teal/purple,
> glitchy headings. Call the theme `cyberpunk-noir`.

**What it will do:**
- Create/edit only `members/<slug>/styles/themes/<new-theme-name>.css`
  (colors, fonts, gradients, shadows, corner geometry, decorative animations).
- Update the single `theme:` value in `members/<slug>/config/site.yaml`.
- Validate afterwards that all required `data-section` blocks
  (`nav, hero, about, projects, experience, skills, contact, footer` — see
  `reference-structure.md`) still exist and no protected file changed.

**What it will never touch:** `base.css`, any YAML/CSV content, `index.html`
structure, scripts, other members' folders, or the team home page.

**Working demo:** `members/linh-pham/` runs the skill-produced
`retro-arcade` theme (`styles/themes/retro-arcade.css`, activated in her
`site.yaml`). Compare her page with `members/minh-tran/` (default theme) to see a
pure-CSS reskin of identical structure.

---

## Editing Team Information

Everything on the home page comes from `/team-config/team.yaml`
(all fields commented in-file):

- **Team name / tagline / description** — `team_name`, `tagline`, `description`.
- **Logo** — `logo:` points into `/shared-assets/` (replace `team-logo.svg` or add
  your own file and update the path).
- **Member list & order** — the `members:` list controls which cards appear and in
  what order (top of the list renders first). Each entry needs `slug` (must equal
  the folder name under `/members/`), `name`, `role`, and optional `blurb`.
  Card photos are pulled automatically from `members/<slug>/assets/about/portrait.jpg`.

`/shared-assets/` holds team-wide branding (logo, shared fonts/icons). Home-page
files reference it as `shared-assets/<file>`; member pages should stay self-contained
and only reach up (`../../shared-assets/`) for genuinely team-wide assets.

---

## Config File Reference

| File | Location | Controls |
|------|----------|----------|
| `team.yaml` | `/team-config/` | Team name, tagline, description, logo path, member registry (card order, names, roles, blurbs) |
| `site.yaml` | `members/<slug>/config/` | Member identity: name, tab title, role, tagline, monogram, location, email, availability pill, portrait path/caption, **active `theme:`**, hero stats, social links |
| `about.yaml` | `members/<slug>/config/` | About section: kicker, heading, paragraphs (`**bold**` supported), focus-card title, focus-area chips |
| `skills.yaml` | `members/<slug>/config/` | Skills section: kicker, heading, skill groups (title, emoji/image icon, pill items) |
| `contact.yaml` | `members/<slug>/config/` | Contact card: kicker, heading, message, CTA email + prefix, footer credit line |
| `experience.csv` | `members/<slug>/config/` | Experience timeline rows: company, role, location, dates, description, logo filename (docs: `experience.csv.md`) |
| `projects.csv` | `members/<slug>/config/` | Project cards: slug (= cover filename), title, description, tech stack, links, dates, featured flag (docs: `projects.csv.md`) |

The same seven files exist inside `/templates/member-portfolio/config/` with the
fictional example member — open any of them to see exactly what to overwrite.

---

## Under the hood

- No build step, no dependencies: `scripts/main.js` in each member folder embeds a
  minimal YAML-subset parser and a CSV parser; `scripts/theme-loader.js` reads the
  `theme:` key and injects `styles/themes/<theme>.css` before first paint.
- `styles/base.css` is **structural only** (layout, grids, spacing) and consumes CSS
  custom properties; theme files define those tokens plus decorative flourishes.
- Section markup is style-agnostic via `data-section="<name>"` wrappers; renderers
  fill `data-slot` containers, so themes and content never collide.
- See `CHANGELOG.md` for versions and `reference-structure.md` for the Phase-0
  analysis of the original single-page portfolio this system is derived from.
