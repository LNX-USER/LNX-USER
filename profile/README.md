# Pictures of the profile

Every picture in the profile README is a self-contained animated SVG drawn by code, in the
style of [lnx-usr.dev](https://lnx-usr.dev). No packages to install: Node 22 is enough.

```bash
node profile/build.mjs            # draw everything into assets/
node profile/build.mjs hero       # draw one picture
node profile/update.mjs           # refresh data/stats.json from t.me and GitHub
```

- `scenes/` holds one file per picture, `lib/` the shared parts: outlined text, sprites, keyframes, the claw, the pile of capsules.
- `art/` holds sprites from the real projects. `data/glyphs.json` holds letter outlines: latin, digits, punctuation.
- `hook.svg` and `year.svg` show live numbers. The workflow `live-pictures.yml` redraws them once a day and keeps them in the `live` branch.
- An SVG inside `<img>` runs no scripts and loads nothing from outside, so sprites are embedded and text is drawn as outlines. With "reduce motion" on, pictures stand still.
- The little man is never redrawn: he moves only as a whole.
