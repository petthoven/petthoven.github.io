# experience.csv — column reference

One row per position, **newest first** (top row renders at the top of the timeline).
Lines starting with `#` are treated as comments and skipped by the parser.
Wrap any value containing commas in `"double quotes"`.

| Column | Required | Format | Description | Example |
|--------|----------|--------|-------------|---------|
| `company` | yes | plain text | Employer / studio / client name. | `Pixel Forge Studio` |
| `role` | yes | plain text | Your job title there. Rendered as the timeline item heading. | `Gameplay Programmer` |
| `location` | yes | plain text | City / country or `Remote`. Shown next to the company. | `Da Nang · Vietnam` |
| `start_date` | yes | `YYYY-MM` | Month you started. Only the year is displayed. | `2022-03` |
| `end_date` | yes | `YYYY-MM` or `present` | Month you left, or the literal word `present` for a current role. | `present` |
| `description` | yes | plain text, quoted | 1–3 sentences on what you owned/shipped there. Quote it — it almost always contains commas. | `"Own the character controller..."` |
| `logo_file` | no | filename | Company logo filename inside `assets/experience/logos/`. Square PNG/SVG, ≥ 96×96 px. Leave empty to render a monogram instead. | `pixel-forge.png` |

Adding a row = adding a timeline entry. No other file needs to change,
except dropping the logo image into `assets/experience/logos/` if you reference one.
