# A11y quick pass (manual checks — no axe-core in this repo)

Generated 2026-12-27T21:20:47.727Z against http://localhost:3000.

| Page | Check | Status | Detail |
|---|---|---|---|
| / | exactly one h1 | pass | found 1 |
| / | alt text on images | pass | 35 images in <main>, 0 missing/empty alt |
| / | focus-visible styles on keyboard focus | pass | {"outline":"solid","shadow":"rgb(242, 237, 228) 0px 0px 0px 3px","width":"2px"} |
| / | body text contrast ≥ 4.5:1 | pass | 15 body paragraphs sampled, min 12.43:1 |
| / | eyebrow/label contrast vs 3:1 (note) | note | min 6.05:1 over 13 short labels (brass on bone/ink) |
| product detail | exactly one h1 naming the product | pass | ["Classic Marble PVC Wall Panel"] |
| product detail | finish swatches are a labelled radiogroup | note | no swatch group rendered |
| product detail | lightbox exposes dialog role | pass | aria-label="[SEED-PLACEHOLDER] Classic Marble PVC Wall Panel" |
| product detail | heading contrast ≥ 3:1 | pass | 6 h2 sampled, min 5.17:1 |
| category | accordion <details open> toggles | pass | open attribute toggles on click |
| category | aria-expanded present before first toggle | note | summary has no aria-expanded until first interaction (native <details> conveys state) |
| /quote | all visible inputs labelled | pass | all visible inputs labelled |
| /quote | exactly one h1 | pass | found 1 |
