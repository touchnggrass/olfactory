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
  "notes": {
    "all": "",
    "top": "Top notes",
    "heart": "Heart notes",
    "base": "Base notes"
  },
  "gender": "unisex"
}
```

`brand`, `name`, and `notes` are the classification input. `url`, `src`, and
`gender` may be present as shown, but are metadata only: do not browse them or
use them as olfactory evidence. URL values may be plain URLs or Markdown-link
strings inside JSON strings. Treat `notes.all` and any supplied top, heart,
and base notes as the supplied fragrance description; ignore empty note
fields. If `notes` is missing or is not an object, ask for a corrected input.

## Method

1. Read `src/data/taxonomy.js`. Use only the family `name` values and each
   family's `subs[].name` values as valid classification labels. Treat this
   file as the source of truth; do not rely on a copied or remembered taxonomy
   list.
2. Base the classification on the supplied `notes` fields. Do not invent
   notes, accords, or product facts, and do not use outside sources. Treat the
   fragrance name and brand as identifiers, not olfactory evidence. Do not use
   the URL, image source, or gender as classification evidence.
3. Choose the single best-supported primary family and one facet within that
   family. Prefer a specific facet when the evidence supports it; otherwise
   choose the closest defensible facet and lower confidence. Do not force a
   secondary classification.
4. Include a secondary family and facet only when the evidence supports a
   distinct additional olfactory direction. The secondary facet must belong to
   the secondary family. If there is no well-supported secondary direction,
   set both secondary values to `null`.
5. Set confidence to `high`, `medium`, or `low` based on the specificity and
   strength of the supplied evidence. Sparse evidence must result in `low`
   confidence and a caveat in `uncertainties`. Note meaningful competing
   interpretations there as well.

Return only valid JSON with exactly this shape. Use exact taxonomy names,
include no comments or Markdown fences, and do not repeat the taxonomy:

{
  "primaryFamily": "exact family name",
  "primaryFacet": "exact facet name from that family",
  "secondaryFamily": null,
  "secondaryFacet": null,
  "confidence": "medium",
  "rationale": "Two or three concise sentences connecting the supplied evidence to the selected facet(s).",
  "uncertainties": []
}

Use exactly one confidence value: `high`, `medium`, or `low`. Before responding,
verify that the two secondary values are either both `null` or both populated,
that each non-null facet belongs to its corresponding family, and that the
output parses as JSON.
