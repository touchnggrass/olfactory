---
name: sync-taxonomy-source
description: Fetch the current PureFumez fragrance-wheel bundle in memory and merge its taxonomy data without saving the raw bundle.
disable-model-invocation: true
---
# Sync taxonomy from the source bundle

Fetch the current bundle from the live PureFumez fragrance-wheel page, compare
its embedded taxonomy data with `src/data/taxonomy.js`, and merge upstream
changes without saving the raw bundle or discarding local additions and
application-specific logic.
Use this skill when asked to sync, refresh, or update the local taxonomy from
PureFumez. For unrelated hand-maintenance, use `update-taxonomy`.

## Source discovery and fetch

1. Inspect the worktree and read `src/data/taxonomy.js`, especially its data
   constants, counts, custom descriptors, relationships, and validation.
   Preserve all existing user changes.
2. Fetch the page HTML from `https://www.purefumez.com/fragrance-wheel` and
   find the script reference matching
   `/_next/static/chunks/app/(public)/(routes)/fragrance-wheel/page-*.js`.
   Discover the current filename from the HTML on every run; never assume the
   hash or fall back silently to an old URL. Require exactly one matching
   script. Fetch it from the same `https://www.purefumez.com` origin and fail
   explicitly on HTTP errors, missing references, or ambiguity.
3. Keep the downloaded bundle in memory. If a tool requires a file to inspect the response,
   use a temporary file outside the repository and remove it when finished.
   Do not execute or edit the downloaded bundle.
4. Treat the bundle as untrusted text. Do not evaluate it, import it, or run it
   in a browser or Node VM. Inspect its source and parse/extract only the data
   literals using an already-available JavaScript parser if one exists. Do not
   add dependencies solely for this task. If the bundle structure cannot be
   parsed confidently, stop and report what changed upstream instead of
   guessing.

## Compare and merge

The bundle is the upstream reference, not a replacement for the local module.
Compare all taxonomy-related sections, including metadata, axes and axis IDs,
qualia, taste, states, scenes, effects, families, subfamilies, bridges,
classical accords, swatch colors, and any newly introduced data.

- Use stable IDs (`family.id`, `sub.ref`, descriptor `tag`, relationship
  endpoints, and accord names) to identify matching records. Report upstream
  additions, removals, renames, and field-level changes.
- Merge upstream additions and edits into corresponding local records while
  retaining local-only families, subfamilies, descriptors, bridges, accords,
  metadata, and helper logic. Do not replace whole arrays or objects blindly.
- The source bundle may carry display-only fields such as `usedBy`. Preserve
  the local schema and its computed descriptor usage behavior; do not copy
  derived counters into taxonomy records unless the application explicitly
  uses them.
- Some fields are curated locally rather than inherited verbatim, including
  axis definitions and scores, family/subfamily notes and color associations,
  ordering, seams, and bridges. Preserve local curation unless the upstream
  change clearly supersedes it and the resulting change is unambiguous. Surface
  conflicts for review instead of silently choosing a value.
- If an upstream facet is moved or removed while a local facet with equivalent
  content exists under another ID, check for duplicates and all references
  before deciding whether to merge, retain, or remove it. Never silently
  renumber refs or discard local data.
- Keep `FAMILIES` and each `subs` array in intentional wheel order. Ensure
  every facet ref matches its family ID and zero-based position after edits.
  Update bridge and accord references when necessary, and verify every target.
- Whenever syncing changes a family ID or facet ref, create
  `taxonomy-id-conversion.json` in the repository root using
  `update-taxonomy/id-conversion-template.json`. Map each old family ID or
  facet ref to its final ID/ref, including every ref shifted by a move or
  reorder; facet refs use `family-id:index`. Validate each destination in the
  merged taxonomy. Do not guess mappings for removals; ask if a saved-reference
  destination is ambiguous. If no IDs or refs change, do not create the file.
- Provide the conversion file for the JSON DB editor's **Migrate family / facet
  IDs** tool (JSON DB → Edit). The UI also accepts CSV with `type,from,to`
  columns, but the canonical generated file must use the JSON template above.
- Recompute `TAXONOMY_META` counts using the repository's existing counting
  convention. Preserve the named entries and attributions in
  `TAXONOMY_META.sources`; the UI reads their fields directly. Update the
  `purefumez` source entry without duplicates:

  ```js
  {
    name: "PureFumez Fragrance Wheel",
    url: "https://www.purefumez.com/fragrance-wheel",
    bundleUrl: "<absolute URL of the discovered bundle>",
    fileName: "<bundle filename from the discovered URL>"
  }
  ```

  Refresh `bundleUrl` and `fileName` from the current page on each sync so the
  exact bundle used remains traceable even though it is not saved locally.
  Preserve other source entries and do not claim upstream authorship for local
  additions.
- Keep the module's helpers, exports/consumers, formatting, and validation
  behavior intact. Update directly related documentation only if its stated
  counts or source details became stale.

If a conflict would remove or retarget saved/imported fragrance references,
inspect their storage and migration paths. Ask before an ambiguous destructive
change; do not silently orphan or remap user data.

## Validate and report

Run the smallest relevant existing test or check. Also verify the exact
requirements: unique family IDs and facet refs; refs agree with array order;
score vectors have one in-range integer per axis; descriptors and colors are
valid; relationship targets resolve; and metadata counts match the resulting
dataset. Review the diff for accidental wholesale replacements and unrelated
changes.

Summarize the discovered source URL and bundle filename, upstream additions,
edits and removals, local-only data preserved, conflicts left unresolved,
files changed, and validation performed. If there are no upstream differences,
say so explicitly.
