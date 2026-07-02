# assets/skills/icons/

Optional image icons for skill groups. By default `config/skills.yaml` uses emoji
for the `icon:` field, so this folder can stay empty.

To use an image instead, drop a square SVG/PNG here (≥ 48×48 px, kebab-case
filename, e.g. `unity-engine.svg`) and set the group's `icon:` to that filename:

```yaml
- title: "Engines"
  icon: "unity-engine.svg"   # resolved to assets/skills/icons/unity-engine.svg
```
