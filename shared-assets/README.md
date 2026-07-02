# /shared-assets/

Assets shared by the team home page and available to all member pages:
team logo, shared fonts, common icons.

- Reference from the home page as `shared-assets/<file>`.
- Reference from a member page as `../../shared-assets/<file>` (members are two
  levels deep) — but prefer keeping member pages fully self-contained and only
  use this folder for genuinely team-wide branding.

Current contents:
- `team-logo.svg` — pixel-paw team mark used in the home page header
  (registered in `/team-config/team.yaml` under `logo:`).
