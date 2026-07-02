# Changelog

## v1.0.0 — 2026-07-02

**First release of the team portfolio template system.**

- **Phase 0** — Analyzed the original single-file reference portfolio
  (`526ccf3 "Initial pfl static page"`); findings documented in
  `reference-structure.md` (sections, class conventions, theme tokens, JS behaviors).
- **Phase 1** — Reusable, self-demoing member template at
  `/templates/member-portfolio/`: commented YAML configs (`site`, `about`, `skills`,
  `contact`), documented CSVs (`experience`, `projects` + `.csv.md` column docs),
  flat `assets/projects-cover/<slug>.jpg` cover rule, structural `base.css` +
  swappable `styles/themes/` skins, dependency-free YAML/CSV loaders
  (`main.js`, `theme-loader.js`). Ships fully populated with fictional example
  member "Jamie Codewell" (portrait, 2 experience rows, 3 projects with covers).
- **Phase 2** — Team home page (`index.html` + `styles/team-home.css` +
  `scripts/team-home.js`) rendering member cards from `/team-config/team.yaml`;
  two example members proving multi-member scaling: `members/minh-tran/`
  (default "Pixel Ember" theme) and `members/linh-pham/`.
- **Phase 3** — Claude Skill `.claude/skills/update-portfolio-style/` for
  content-safe reskins, with working demo theme `retro-arcade` applied to
  `members/linh-pham/`.
- **Phase 4** — Root `README.md` rewritten: new-member walkthrough, art-style
  skill usage, team info editing, and full config file reference.

> Note: the original reference page previously at the repo root was replaced by
> the team home page; it remains available in git history (`526ccf3`) and its
> structure is preserved in `reference-structure.md`.
