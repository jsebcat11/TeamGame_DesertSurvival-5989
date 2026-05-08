# Design Direction — 砂漠からの脱出

## Concept
Survival thriller. You're stranded in the Sahara. Every decision matters.
Dark, tense, cinematic. Desert colors — hot sand, scorched earth, deep night sky.

## Colors (CSS variables)
- `--color-bg`: #0d0a07 (near-black warm)
- `--color-surface`: #1a1208 (dark earth)
- `--color-surface-2`: #2a1e0e (warm dark)
- `--color-border`: #3d2f1a
- `--color-sand`: #c8963e (primary sand gold)
- `--color-sand-light`: #e8b96a
- `--color-sand-pale`: #f5dba0
- `--color-danger`: #c0392b
- `--color-danger-light`: #e74c3c
- `--color-success`: #27ae60
- `--color-text`: #f0e6d3
- `--color-text-muted`: #9a8060
- `--color-heat`: #d4590a (scorched orange)

## Typography
- Display: "Cinzel" (dramatic, ancient feel) → headings
- Body: "Noto Sans JP" (Japanese readability) → body text, UI
- Mono: for scores/numbers

## Layout
- Full-screen dark background with subtle sand/noise texture
- Dramatic large headings with sand gradient
- Cards with dark surface, sand-colored borders
- Drag & drop with visual feedback

## Motion
- Page transitions: fade + slight upward drift
- Item drag: scale up + shadow
- Phase reveal: staggered list items
- Timer: pulse when < 30s

## Aesthetic
Desert survival. Not cute. Gritty, urgent, atmospheric.
Think: Dune + survival thriller UI.
