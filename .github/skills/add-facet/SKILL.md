---
name: add-facet
description: Add a well-integrated scent facet to an existing taxonomy family.
disable-model-invocation: true
---
# Add a scent facet

Implement one new facet in the existing olfactory taxonomy. Treat a facet as a
`sub` entry inside a family in `src/data/taxonomy.js`.

## Request

- Target family ID: `[family-id]`
- Facet name: `[facet-name]`
- Distinguishing scent character and any evidence or references: `[details]`

If any required detail is missing or the facet does not have a clear distinction
from existing facets, inspect the taxonomy and ask for clarification before
editing. Do not invent supporting evidence.

## Instructions

1. Read `src/data/taxonomy.js` and inspect the target family's complete facet
   sequence, the neighboring families and their `seamIn` descriptions, and the
   taxonomy's validation code before making changes. Confirm the family exists
   and the proposed facet is not a duplicate or better represented by an
   existing facet.
2. Plan the facet's position by comparing its scent character with the facets
   before and after it. The order of `family.subs` determines adjacent wheel
   wedges, so choose the position that makes the transitions between neighbors
   most coherent; do not append automatically or sort alphabetically. Reorder
   existing facets in the target family when needed to improve the sequence,
   while keeping the family's overall identity and meaningful progression.
   Consider the family boundary as well when placing a facet at the beginning
   or end. The final sequence should read as a deliberate olfactory transition,
   not merely a list of independent descriptors.
3. Add exactly one facet object in the chosen position, following the
   surrounding formatting and schema:
   - `ref`: after ordering the family, use the family ID and the facet's
     zero-based position (for example, `green:9`). Renumber every facet in that
     family so refs match array order and remain unique.
   - `name` and `note`: use a concise recognizable name and a specific,
     distinguishing description.
   - `materials` and `objectSmells`: include relevant, supportable entries;
     use empty arrays when there are none.
   - `scores`: provide exactly 10 integer scores, in the order of `AXIS_IDS`
     (`weight`, `temperature`, `moisture`, `sweetness`, `edge`, `grain`,
     `diffusion`, `luminosity`, `persistence`, `cleanliness`). Each score must
     be from -3 through 3. Judge each axis independently using its definition
     in `AXES`; do not fill scores by analogy alone.
   - `state`, `qualia`, `taste`, `scenes`, and `effects`: use the existing
     vocabulary when it fits, and empty arrays when it does not. Only add
     vocabulary elsewhere in the taxonomy if the new facet truly requires it.
   - `colorAssociation`: use colors defined in `SWATCH_COLORS` and meaningful
     weights consistent with neighboring facets.
4. Preserve facet content while reordering. Update `TAXONOMY_META` counts only
   when required by the resulting data and follow the existing counting
   convention. Add a `BRIDGES` entry only when there is a specific, explainable
   connection to another facet. Update a `CLASSICAL_ACCORDS` entry only when
   the new facet genuinely belongs in that accord; update refs for any existing
   facets whose IDs changed. Do not add speculative links.
   If insertion or reordering changes any existing facet refs, create
   `taxonomy-id-conversion.json` in the repository root from
   `update-taxonomy/id-conversion-template.json`. Include every old-to-final
   ref pair (for example, `"green:9": "green:10"`), and verify each destination
   exists in the finished taxonomy. Do not include a mapping for the newly
   added facet because it has no old ID. If no existing family IDs or facet
   refs change, do not create a conversion file.
5. Search for all uses of refs being changed, including taxonomy links,
   application data handling, and import/export paths. Saved and imported
   fragrance records may contain facet refs: provide the conversion file for
   the JSON DB editor's **Migrate family / facet IDs** tool (JSON DB → Edit)
   so users can preserve their associations. The editor accepts the canonical
   JSON format and a CSV alternative (`type,from,to`); always create the JSON
   conversion file. Never silently orphan or retarget records. Avoid unrelated
   changes.
6. Run the smallest relevant validation available in this repository. If there
   is no suitable test or validation command, perform focused checks that
   family array order matches ref suffixes, refs are unique, all bridges and
   accords resolve, affected saved/imported refs remain valid, and schema,
   score count/range, and metadata are correct.

Summarize the facet added, why its position makes sense between its neighbors,
any facets reordered or refs migrated, related links or counts changed, and the
validation performed.
