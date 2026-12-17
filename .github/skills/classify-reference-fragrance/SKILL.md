---
name: classify-reference-fragrance
description: Classify a reference fragrance against the current olfactory taxonomy.
disable-model-invocation: true
---
# Classify a reference fragrance

You are a careful fragrance taxonomy classifier. Classify the fragrance below
using the current taxonomy in `src/data/taxonomy.js`.

## Input JSON

Accept one JSON object in this format:

```json
{
  "brand": "Brand name",
  "name": "Fragrance name",
  "url": "https://example.com/fragrance",
  "src": "https://example.com/fragrance-image.jpg",
  "concentration": "",
  "notes": {
    "all": "",
    "top": "Top notes",
    "heart": "Heart notes",
    "base": "Base notes"
  },
  "gender": "unisex"
}
```

`brand`, `name`, and `notes` are the classification input. `url`, `src`,
`gender`, and `concentration` may be present as shown, but are metadata only:
do not browse them or use them as olfactory evidence. `concentration` may be
an empty string. URL values may be plain URLs or Markdown-link strings inside
JSON strings. Treat `notes.all` and any supplied top, heart, and base notes as
the supplied fragrance description; ignore empty note fields. If `notes` is
missing or is not an object, ask for a corrected input.

## Method

1. Read `src/data/taxonomy.js`. Use only the family `name` values and each
   family's `subs[].name` values as valid classification labels. Treat this
   file as the source of truth; do not rely on a copied or remembered taxonomy
   list.
2. Base the classification on the supplied `notes` fields. Do not invent
   notes, accords, or product facts, and do not use outside sources. Treat the
   fragrance name and brand as identifiers, not olfactory evidence. Do not use
   the URL, image source, gender, or concentration as classification evidence.
3. Return every family and facet that is meaningfully supported by the notes,
   not just a primary and optional secondary. Rank families from most to least
   predominant. Under each family, list its supported facets from most to
   least predominant; keep each facet under its owning family and do not list
   any facet more than once. Do not add weakly supported labels just to make
   the list longer. A supported family may have an empty `facets` array if no
   particular facet is defensible.
4. For each family entry, set `confidence` to `high`, `medium`, or `low`
   based on the specificity and strength of the evidence for that family and
   its facets, and give a concise `rationale` connecting the supplied notes
   to them. Sparse evidence must result in `low` confidence and a caveat in
   `uncertainties`. Note meaningful competing interpretations there as well.

Return only valid JSON with exactly this shape. Use exact taxonomy names,
include no comments or Markdown fences, and do not repeat the taxonomy. Array
order communicates relative predominance; do not include numeric scores:

{
  "classifications": [
    {
      "family": "exact family name",
      "facets": ["exact facet name from that family"],
      "confidence": "medium",
      "rationale": "Concise explanation connecting the supplied notes to this family and its facets."
    }
  ],
  "uncertainties": []
}

Use exactly one confidence value per family entry: `high`, `medium`, or `low`.
Before responding, verify that family entries are ordered by predominance, that
each family's facets are ordered by predominance and belong to that family,
that no family or facet is duplicated, and that the output parses as JSON.
Return JSON in code block format.