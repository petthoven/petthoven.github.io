# projects.csv — column reference

One row per project; rows render top-to-bottom in the Projects section.
Lines starting with `#` are treated as comments and skipped by the parser.
Wrap any value containing commas in `"double quotes"`.

| Column | Required | Format | Description | Example |
|--------|----------|--------|-------------|---------|
| `project_slug` | yes | kebab-case, unique | Machine ID for the project. **Must exactly match the cover image filename**: `assets/projects-cover/<project_slug>.jpg` (flat folder, no subfolders). | `neon-runner` |
| `title` | yes | plain text | Display name of the project. | `Neon Runner` |
| `short_description` | yes | plain text, quoted | 1–3 sentence pitch shown on the card. Quote it — it usually contains commas. | `"An endless runner where..."` |
| `tech_stack` | yes | ` · `-separated list | Technologies used, joined with ` · ` (space-dot-space). Rendered as the small type line above the title. | `Unity · C# · FMOD` |
| `project_url` | no | full URL | Live/playable link (store page, itch.io, web build). Empty = button hidden. | `https://...itch.io/neon-runner` |
| `repo_url` | no | full URL | Source repository link. Empty = button hidden. | `https://github.com/...` |
| `start_date` | yes | `YYYY-MM` | When work started. Years are shown as the project period. | `2023-01` |
| `end_date` | yes | `YYYY-MM` or `present` | When it shipped/stopped, or `present` if ongoing. | `2023-11` |
| `featured` | yes | `true` / `false` | `true` marks the card with a ★ Featured badge. | `true` |

## Cover image rule (mandatory)

Every row needs a matching cover image, flat (not nested):

```
assets/projects-cover/<project_slug>.jpg
```

Landscape JPEG, recommended 800×450 (16:9), < 300 KB. The page shows a labeled
placeholder block if the image is missing — that's your cue the filename doesn't
match the slug.
