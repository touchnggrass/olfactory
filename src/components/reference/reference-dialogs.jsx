function ReferenceEditDialog({
  reference,
  draft,
  setDraft,
  referenceJsonVisible,
  onToggleJson,
  referenceJsonCopied,
  onCopyReferenceJson,
  referenceJsonPreview,
  onClose,
  onSave
}) {
  return (
    <ModalShell
      title="Edit"
      // subtitle={reference?.name || "Reference"}
      ariaLabel="Edit reference fragrance"
      onClose={onClose}
      closeLabel="Close edit dialog"
      headerActions={
        <ToggleButton
          onClick={onToggleJson}
          active={referenceJsonVisible}
          variant="custom"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium"
          activeClassName="border-ink bg-ink text-white"
          inactiveClassName="border-borderline text-mutedink hover:bg-parchment hover:text-ink"
        >
          <i className="fa-solid fa-braces" aria-hidden="true" />
          {referenceJsonVisible ? "Hide JSON" : "Show JSON"}
        </ToggleButton>
      }
    >
      {referenceJsonVisible && (
        <div className="rounded-xl border border-borderline bg-parchment/60 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
              JSON DB Information
            </span>
            <button
              type="button"
              onClick={onCopyReferenceJson}
              className="h-7 rounded-md border border-borderline bg-white px-2.5 text-xs text-mutedink hover:text-ink"
            >
              {referenceJsonCopied ? "Copied" : "Copy JSON"}
            </button>
          </div>
          <pre className="max-h-64 overflow-auto rounded-lg border border-borderline bg-white p-3 text-[11px] leading-relaxed text-ink">
            <code>{referenceJsonPreview}</code>
          </pre>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Fragrance Name
          <input
            type="text"
            value={draft.name}
            onChange={event => setDraft(prev => ({ ...prev, name: event.target.value }))}
            className="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white px-3 text-sm font-normal normal-case tracking-normal text-ink"
          />
        </label>
        <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Brand
          <input
            type="text"
            value={draft.brand}
            onChange={event => setDraft(prev => ({ ...prev, brand: event.target.value }))}
            className="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white px-3 text-sm font-normal normal-case tracking-normal text-ink"
          />
        </label>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Reference URL
          <input
            type="url"
            value={draft.url}
            onChange={event => setDraft(prev => ({ ...prev, url: event.target.value }))}
            className="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white px-3 text-sm font-normal normal-case tracking-normal text-ink"
          />
        </label>
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Image URL
          <input
            type="url"
            value={draft.imageUrl}
            onChange={event => setDraft(prev => ({ ...prev, imageUrl: event.target.value }))}
            className="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white px-3 text-sm font-normal normal-case tracking-normal text-ink"
          />
        </label>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Concentration
          <SelectControl
            variant="unstyled"
            value={draft.concentration}
            onChange={event => setDraft(prev => ({ ...prev, concentration: event.target.value }))}
            className="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white px-3 text-sm font-normal tracking-normal text-ink"
          >
            <option value="">select concentration</option>
            {draft.concentration && !CONCENTRATIONS.includes(draft.concentration) && (
              <option value={draft.concentration}>{String(draft.concentration).toLocaleLowerCase()}</option>
            )}
            {CONCENTRATIONS.map(concentration => (
              <option key={concentration} value={concentration}>{concentration}</option>
            ))}
          </SelectControl>
        </label>
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Gender
          <div className="relative mt-1">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs">
              <GenderIcon gender={draft.gender} />
            </span>
            <SelectControl
              variant="unstyled"
              value={draft.gender}
              onChange={event => setDraft(prev => ({ ...prev, gender: event.target.value }))}
              className="control-input h-10 w-full rounded-lg border border-borderline bg-white pl-7 pr-3 text-sm font-normal lowercase tracking-normal text-ink"
            >
              <option value="Masculine">Masculine</option>
              <option value="Feminine">Feminine</option>
              <option value="Unisex">Unisex</option>
            </SelectControl>
          </div>
        </label>
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Notes</span>
          <ToggleButtonGroup label="Note entry format" className="inline-flex rounded-lg border border-borderline bg-parchment/60 p-0.5">
            <ToggleButton
              variant="segment"
              onClick={() => setDraft(prev => ({ ...prev, notesMode: "pyramid" }))}
              active={draft.notesMode === "pyramid"}
            >
              Pyramid
            </ToggleButton>
            <ToggleButton
              variant="segment"
              onClick={() => setDraft(prev => ({ ...prev, notesMode: "all" }))}
              active={draft.notesMode === "all"}
            >
              All notes
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
        {draft.notesMode === "pyramid" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              ["topNotesText", "Top", "Bergamot, Apple"],
              ["heartNotesText", "Heart", "Rose, Ceylon tea"],
              ["baseNotesText", "Base", "Musk, Oakmoss"]
            ].map(([field, label, placeholder]) => (
              <label key={field} className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                {label} notes
                <textarea
                  rows={2}
                  value={draft[field]}
                  onChange={event => setDraft(prev => ({ ...prev, [field]: event.target.value }))}
                  placeholder={placeholder}
                  className="mt-1 w-full resize-y rounded-md border border-borderline bg-white px-2 py-1.5 text-xs font-normal normal-case tracking-normal text-ink placeholder:text-stone-400"
                />
              </label>
            ))}
          </div>
        ) : (
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
            All notes
            <textarea
              rows={3}
              value={draft.notesText}
              onChange={event => setDraft(prev => ({ ...prev, notesText: event.target.value }))}
              placeholder="Bergamot, Rose, Musk, Oakmoss"
              className="mt-1 w-full resize-y rounded-md border border-borderline bg-white px-2 py-1.5 text-xs font-normal normal-case tracking-normal text-ink placeholder:text-stone-400"
            />
          </label>
        )}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div>
          <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
            Families
          </label>
          <FamilyFacetSelector
            ariaLabel="Search families"
            query={draft.familyQuery}
            onQueryChange={value => setDraft(prev => ({ ...prev, familyQuery: value }))}
            placeholder="Search families…"
            inputClassName="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white text-sm text-ink placeholder:text-stone-400"
            listClassName="mt-1.5 max-h-32 overflow-y-auto rounded-md border border-borderline bg-white p-1"
            items={FAMILIES
              .filter(family => family.name.toLowerCase().includes((draft.familyQuery || "").trim().toLowerCase()))
              .sort((a, b) => {
                const aSelected = draft.familyIds.includes(a.id);
                const bSelected = draft.familyIds.includes(b.id);
                return Number(bSelected) - Number(aSelected) || a.name.localeCompare(b.name);
              })
              .map(family => ({ family }))}
            selectedValues={draft.familyIds}
            onSelect={({ family }) => setDraft(prev => {
              const selected = prev.familyIds.includes(family.id);
              return {
                ...prev,
                familyIds: selected
                  ? prev.familyIds.filter(id => id !== family.id)
                  : [...prev.familyIds, family.id],
                facetRefs: selected
                  ? prev.facetRefs.filter(ref => SUB_LOOKUP[ref]?.family.id !== family.id)
                  : prev.facetRefs
              };
            })}
          />
        </div>
        <div>
          <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
            Facets
          </label>
          <FamilyFacetSelector
            ariaLabel="Search facets"
            query={draft.facetQuery}
            onQueryChange={value => setDraft(prev => ({ ...prev, facetQuery: value }))}
            placeholder="Search facets or families…"
            inputClassName="control-input mt-1 h-10 w-full rounded-lg border border-borderline bg-white text-sm text-ink placeholder:text-stone-400"
            listClassName="mt-1.5 max-h-32 overflow-y-auto rounded-md border border-borderline bg-white p-1"
            items={FLAT_SUBS
              .filter(({ family, sub }) => {
                const query = (draft.facetQuery || "").trim().toLowerCase();
                return !query || sub.name.toLowerCase().includes(query) || family.name.toLowerCase().includes(query) ||
                  `${family.name} · ${sub.name}`.toLowerCase().includes(query);
              })
              .sort((a, b) => {
                const aSelected = draft.facetRefs.includes(a.sub.ref);
                const bSelected = draft.facetRefs.includes(b.sub.ref);
                return Number(bSelected) - Number(aSelected) || a.sub.name.localeCompare(b.sub.name);
                })}
            selectedValues={draft.facetRefs}
            onSelect={({ family, sub }) => setDraft(prev => {
              const selected = prev.facetRefs.includes(sub.ref);
              return {
                ...prev,
                familyIds: selected || prev.familyIds.includes(family.id)
                  ? prev.familyIds
                  : [...prev.familyIds, family.id],
                facetRefs: selected
                  ? prev.facetRefs.filter(ref => ref !== sub.ref)
                  : [...prev.facetRefs, sub.ref]
              };
            })}
          />
        </div>
      </div>
      <div className="flex justify-end gap-1.5">
        <button
          type="button"
          onClick={onClose}
          className="h-8 rounded-md border border-borderline px-2.5 text-xs text-mutedink"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          className="h-8 rounded-md bg-ink px-2.5 text-xs font-medium text-white"
        >
          Save
        </button>
      </div>
    </ModalShell>
  );
}

function PasteJsonImportDialog({
  open,
  text,
  error,
  onTextChange,
  onReadClipboard,
  onImport,
  onClose
}) {
  if (!open) return null;
  return (
    <ModalShell
      title="Paste JSON"
      titleId="paste-json-title"
      subtitle="Paste a JSON export containing one or more reference fragrances."
      maxWidth="max-w-2xl"
      onClose={onClose}
      closeLabel="Close paste import dialog"
      bodyClassName="flex flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-5"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-lg border border-borderline bg-white px-4 text-sm font-medium text-mutedink hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onImport}
            disabled={!text.trim()}
            className="min-h-11 rounded-lg bg-ink px-4 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Import JSON
          </button>
        </>
      }
    >
      <button
        type="button"
        onClick={onReadClipboard}
        className="min-h-11 self-start rounded-lg border border-borderline bg-white px-3 text-sm font-medium text-ink hover:bg-parchment"
      >
        <i className="fa-regular fa-clipboard mr-1.5" aria-hidden="true" />
        Paste from clipboard
      </button>
      <p className="text-xs text-mutedink">
        On phones, you can also tap and hold in the box below and choose Paste.
      </p>
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      )}
      <textarea
        value={text}
        onChange={onTextChange}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Paste reference JSON"
        placeholder='{"references":[...]}'
        className="min-h-[35vh] w-full flex-1 rounded-xl border border-borderline bg-parchment/50 p-3 font-mono text-base leading-relaxed text-ink focus:border-ink focus:bg-white focus:outline-none sm:text-xs"
      />
    </ModalShell>
  );
}

function ReferenceJsonEditorDialog({
  open,
  referenceCount,
  text,
  error,
  status,
  copied,
  conversionText,
  onTextChange,
  onConversionTextChange,
  onApplyConversions,
  onFormat,
  onCopy,
  onDeleteAll,
  onReset,
  onSave,
  onClose
}) {
  const [migrationOpen, setMigrationOpen] = React.useState(false);
  React.useEffect(() => {
    if (!open) setMigrationOpen(false);
  }, [open]);
  if (!open) return null;
  return (
    <ModalShell
      title="Reference JSON Database"
      titleId="json-db-editor-title"
      subtitle={<>Edit entries, notes, concentration, <code>familyIds</code>, or <code>facetRefs</code> directly. Saving replaces the current database.</>}
      maxWidth="max-w-4xl"
      onClose={onClose}
      closeLabel="Close JSON DB editor"
      bodyClassName="flex flex-1 flex-col gap-3 overflow-y-auto p-5"
      footer={
        <>
          <button
            type="button"
            onClick={onDeleteAll}
            disabled={referenceCount === 0}
            className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <i className="fa-solid fa-trash" aria-hidden="true"></i> Delete
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-borderline bg-white px-4 text-xs font-medium text-mutedink hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onReset}
            className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onSave}
            className="h-9 rounded-lg bg-ink px-4 text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90"
          >
            Save
          </button>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onFormat}
            className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
          >
            Format JSON
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
          >
            {copied ? "Copied" : "Copy JSON"}
          </button>
          <button
            type="button"
            onClick={() => setMigrationOpen(value => !value)}
            aria-expanded={migrationOpen}
            aria-controls="id-migration-panel"
            className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
          >
            <i className="fa-solid fa-shuffle mr-1.5" aria-hidden="true" />
            {migrationOpen ? "Hide ID migration" : "Migrate IDs"}
          </button>
        </div>
        <span className="text-[11px] text-mutedink">
          Stored key: <code>{STORAGE_KEY}</code>
        </span>
      </div>
      <section
        id="id-migration-panel"
        hidden={!migrationOpen}
        className="space-y-2 rounded-xl border border-borderline bg-parchment/50 p-3"
      >
        <div>
          <h3 className="text-xs font-semibold text-ink">Migrate IDs</h3>
          <p className="mt-0.5 text-[11px] text-mutedink">
            Apply a conversion table to the JSON below, review the result, then Save.
          </p>
        </div>
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
          Paste conversion table (JSON or CSV)
          <textarea
            value={conversionText}
            onChange={onConversionTextChange}
            rows={4}
            spellCheck={false}
            aria-label="Family and facet ID conversion table"
            placeholder={'{\n  "families": { "old-family": "new-family" },\n  "facets": { "old-family:2": "new-family:4" }\n}'}
            className="mt-1 w-full resize-y rounded-lg border border-borderline bg-white p-2 font-mono text-[11px] leading-relaxed text-ink"
          />
        </label>
        <div className="grid gap-2 text-[10px] leading-relaxed text-mutedink sm:grid-cols-2">
          <p>
            <strong className="text-ink">Recommended JSON:</strong> map old IDs to current IDs in
            <code> families </code> and <code> facets </code>. Facet refs use
            <code> family-id:index</code>.
          </p>
          <p>
            <strong className="text-ink">CSV alternative:</strong> use columns
            <code> type,from,to</code>, then rows such as
            <code> family,old-family,new-family</code> or
            <code> facet,old-family:2,new-family:4</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={onApplyConversions}
          disabled={!conversionText.trim()}
          className="h-8 rounded-lg bg-ink px-3 text-xs font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Apply conversions to database
        </button>
        {status && <p role="status" className="text-xs text-green-800">{status}</p>}
      </section>
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </div>
      )}
      <textarea
        value={text}
        onChange={onTextChange}
        spellCheck={false}
        aria-label="Reference JSON database editor"
        className="min-h-[48vh] w-full flex-1 rounded-xl border border-borderline bg-parchment/50 p-3 font-mono text-xs leading-relaxed text-ink focus:border-ink focus:bg-white focus:outline-none"
      />
    </ModalShell>
  );
}
