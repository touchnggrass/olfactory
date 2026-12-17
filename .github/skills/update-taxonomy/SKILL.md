---
name: update-taxonomy
description: Maintain taxonomy families, facets, ordering, and relationships safely.
disable-model-invocation: true
---
# Update the olfactory taxonomy

Make a requested maintenance change to the taxonomy in
`src/data/taxonomy.js`, such as revising or renaming an existing entry,
reordering facets or families, changing relationships, or removing an entry.
Use the `add-facet` skill when the task is only to add a facet to an existing
family. For a request that combines adding a facet with broader taxonomy
maintenance, apply both sets of guidance.
Refer to the following templates for the expected format of the resulting 
taxonomy data.

```js
{ 
  "id": "axis-id", "label": "axis", 
  "poleLow": "", "poleHigh": "", "color": "", 
  "means": "", 
  "notConfusedWith": "", 
  "lexicon": [] 
}
```

```js
{
  "ref": "family-id:0",
  "name": "facet name",
  "note": "description",
  "materials": [],
  "objectSmells": [],
  "scores": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "state": [], "qualia": [], "taste": [], "scenes": [], "effects": [], "colorAssociation": []
}
```

```js
{
  "id": "family-id",
  "name": "Family", 
  "description": "description", 
  "seamIn": "facet → facet: description", 
  "hue": 0, "chroma": 0, "colorAssociation": [{ "color": "color", "weight": 0 }],
  "subs": []
}
```

## Request

- Requested taxonomy change: `[describe the exact change]`
- Affected family or facet IDs: `[IDs, if known]`
- Rationale or evidence: `[details]`

If the target, intended meaning, replacement for a removed entry, or treatment
of existing references is ambiguous, ask for clarification before editing. Do
not invent taxonomy facts or silently choose a replacement classification.

## Instructions

1. Inspect the worktree and read the relevant parts of
   `src/data/taxonomy.js`, including the full affected family or family
   sequence, taxonomy definitions, relationships, and validation code. Trace
   consumers of any fields or IDs being changed. Preserve unrelated work and
   make only changes required by the request.
2. Keep the existing data model and style:
   - Families use `id`, `name`, `description`, `seamIn`, display properties,
     and an ordered `subs` array.
   - Facets use `ref`, `name`, `note`, `materials`, `objectSmells`, `scores`,
     `state`, `qualia`, `taste`, `scenes`, `effects`, and `colorAssociation`.
   - Facet `scores` contain one integer from -3 through 3 for each axis in
     `AXIS_IDS` order. Read the corresponding `AXES` definitions and score
     meanings independently.
   - Reuse existing descriptor vocabulary and `SWATCH_COLORS` entries where
     appropriate. Only extend shared vocabularies when the requested change
     requires it.
3. Treat order as meaningful. `FAMILIES` order and each family's `subs` order
   determine wheel adjacency. When a requested change affects sequence,
   compare neighboring facets and family boundaries and preserve a coherent
   olfactory progression; do not sort alphabetically or reorder unrelated
   families. If family order changes, review and update affected `seamIn`
   descriptions.
4. Keep facet refs consistent with the final order: each facet ref must use its
   family ID and zero-based position in that family's `subs` array. When
   reordering, renaming IDs, or removing entries changes refs, update every
   affected reference, including `BRIDGES` endpoints and `CLASSICAL_ACCORDS`
   members. Confirm all relationship targets still resolve. Do not add
   speculative bridges or accord memberships.
   Whenever any family ID or facet ref changes, create
   `taxonomy-id-conversion.json` in the repository root using
   `update-taxonomy/id-conversion-template.json` as the schema. Include each
   changed old ID/ref as a key and its final ID/ref as the value; facet refs
   include the family ID and index (for example, `"old-family:2":
   "new-family:4"`). Validate every destination against the final taxonomy.
   Include mappings for all refs shifted by an insertion, removal, or reorder;
   do not guess a destination for a deleted entry. If no IDs or refs change,
   do not create a conversion file.
5. Protect saved and imported fragrance data. Search for changed IDs in
   application code and inspect local-storage, import, and export behavior;
   records may refer to families through `family:${id}` keys or `familyIds`,
   and to facets through `targetKey`, `targetKeys`, `facetRef`, `facetRefs`, or
   `secondaryTargetKeys`. If a change would invalidate saved or imported
   references, provide the conversion file for the JSON DB editor's
   **Migrate family / facet IDs** tool (JSON DB → Edit). The tool also accepts
   CSV with `type,from,to` columns, but create the canonical JSON file above.
   For removals, ask before discarding or retargeting associations when no
   unambiguous mapping exists. Follow the existing versioning convention; do
   not change source attribution or its version unless the provenance itself
   is being updated.
6. Update `TAXONOMY_META` counts only when the data change affects them and
   follow the repository's counting convention. Do not adjust counts or
   unrelated fields speculatively.
7. Validate the exact change using the smallest relevant test or check
   available. If no suitable command exists, perform focused checks for
   duplicate IDs/refs, ref-to-order consistency, score length and range,
   vocabulary/color validity, relationship targets, metadata counts, and
   preservation or migration of affected saved/imported references. Review the
   final diff for unrelated edits.

Summarize what changed, why any ordering or relationship changes were needed,
how affected references were preserved, and what validation was performed.
