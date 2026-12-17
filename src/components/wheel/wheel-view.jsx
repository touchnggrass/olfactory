function WheelView({
  colorMode,
  setColorMode,
  activeAxisObj,
  genderOptions,
  genderFilters,
  onChangeGenderFilter,
  hideEmpty,
  onToggleHideEmpty,
  emptyFamilyCount,
  hideEmptyFacets,
  onToggleHideEmptyFacets,
  emptyFacetCount,
  searchQuery,
  onSearchQueryChange,
  searchResults,
  onSelectSub,
  onSelectFamily,
  focus,
  onResetWheel,
  theme,
  selectedRef,
  hoverRef,
  onHoverSub,
  hoverFamilyId,
  onHoverFamily,
  descriptorHighlight,
  bridgeRefs,
  referencesByTarget,
  activeHoverSub,
  activeHoverFamily,
  selectedSubEntry,
  focusedFamilyObj,
  wants,
  onAddReference,
  onRemoveReference,
  onUpdateReference,
  onEditReference,
  onToggleWant,
  onSelectFamilyFromInspector,
  onOpenReferenceTarget,
  onOpenBrand,
  onClearSelectedRef,
  onClearFamilyFocus,
  descriptorHits,
  shownHitCount,
  onClearWants
}) {
  const { osmo, purefumez } = TAXONOMY_META.sources;

  const handleToggleGender = gender => {
    const selected = genderFilters.includes(gender)
      ? genderFilters.filter(value => value !== gender)
      : [...genderFilters, gender];
    onChangeGenderFilter(selected);
  };

  return (
    <>
      <div className="wheel-controls rounded-2xl border border-borderline bg-white p-3 shadow-sm space-y-3 sm:p-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] pt-1 text-mutedink">
              Color by
            </span>
            <div className="flex flex-wrap flex-col gap-2">
              <ToggleButtonGroup label="Color by type" className="flex flex-wrap gap-1.5">
                {["family", "coverage"].map(mode => {
                  const active = colorMode === mode;
                  const label = mode === "family" ? "Family" : "Reference Coverage";
                  return (
                    <TogglePill
                      key={mode}
                      onClick={() => setColorMode(mode)}
                      active={active}
                      className="lowercase"
                      label={label}
                    >
                    </TogglePill>
                  );
                })}
              </ToggleButtonGroup>

              <ToggleButtonGroup label="Color by axis" className="flex flex-wrap gap-1.5">
                {AXES.map(axis => (
                  <TogglePill
                    key={axis.id}
                    onClick={() => setColorMode(axis.id)}
                    active={colorMode === axis.id}
                    className="lowercase"
                    label={axis.label}
                  >
                  </TogglePill>
                ))}
              </ToggleButtonGroup>

              {activeAxisObj && (
                <div className="flex flex-wrap flex-col gap-2 pt-1 pb-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-mutedink">
                    <span className="font-semibold text-ink">{activeAxisObj.poleLow}</span>
                    <span className="flex overflow-hidden rounded-md border border-borderline">
                      {AXIS_STEP_COLORS.map((hex, i) => (
                        <span
                          key={hex}
                          className="px-2 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: hex, color: getContrastInk(hex) }}
                        >
                          {activeAxisObj.lexicon[i]}
                        </span>
                      ))}
                    </span>
                    <span className="font-semibold text-ink">{activeAxisObj.poleHigh}</span>
                  </div>
                  <div className="inline-block w-full text-[11px] italic sm:w-auto">
                    {activeAxisObj.means} Not: {activeAxisObj.notConfusedWith}
                  </div>
                </div>
              )}

              {colorMode === "coverage" && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-mutedink pt-1 pb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-5 rounded border border-borderline bg-stone-300/40" />
                    No reference yet (low opacity)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-5 rounded bg-ink/80" />
                    Reference fragrance attached (high opacity)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
            Filter by
          </span>
          <div className="flex flex-wrap flex-w-row-m-col gap-1.5">
            <ToggleButtonGroup label="Filter by gender" className="inline-flex flex-wrap gap-1 mr-2">
              <TogglePill
                active={genderOptions.every(gender => genderFilters.includes(gender))}
                onClick={() => onChangeGenderFilter(genderOptions)}
                className="lowercase"
                label="All"
              />
              {genderOptions.map(gender => (
                <TogglePill
                  key={gender}
                  active={genderFilters.includes(gender)}
                  onClick={() => handleToggleGender(gender)}
                  className="lowercase"
                  label={gender}
                />
              ))}
            </ToggleButtonGroup>
            <div className="flex flex-wrap gap-1.5">
              <ToggleButton
                onClick={onToggleHideEmpty}
                active={hideEmpty}
                variant="custom"
                title={hideEmpty ? `${emptyFamilyCount} empty families hidden` : `${emptyFamilyCount} empty families visible`}
                activeClassName="border-ink bg-ink font-medium text-white"
                inactiveClassName="border-borderline text-mutedink hover:border-ink/40 hover:text-ink"
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors"
              >
                <i
                  className={`fa-solid ${hideEmpty ? "fa-eye-slash text-rose-400" : "fa-eye text-emerald-500"}`}
                  aria-hidden="true"
                />
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${hideEmpty ? "bg-white/20 text-white" : "bg-parchment text-ink"}`}>
                  {emptyFamilyCount}
                </span>
              </ToggleButton>
              <ToggleButton
                onClick={onToggleHideEmptyFacets}
                active={hideEmptyFacets}
                variant="custom"
                title={hideEmptyFacets ? `${emptyFacetCount} facets without examples hidden` : `${emptyFacetCount} facets without examples visible`}
                aria-label={`${hideEmptyFacets ? "Show" : "Hide"} facets without examples (${emptyFacetCount})`}
                activeClassName="border-ink bg-ink font-medium text-white"
                inactiveClassName="border-borderline text-mutedink hover:border-ink/40 hover:text-ink"
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors"
              >
                <i
                  className={`fa-solid ${hideEmptyFacets ? "fa-eye-slash text-rose-400" : "fa-eye text-emerald-500"}`}
                  aria-hidden="true"
                />
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${hideEmptyFacets ? "bg-white/20 text-white" : "bg-parchment text-ink"}`}>
                  {emptyFacetCount}
                </span>
              </ToggleButton>
            </div>
          </div>
        </div>

        <div className="relative max-w-lg">
          <input
            type="search"
            value={searchQuery}
            onChange={event => onSearchQueryChange(event.target.value)}
            placeholder={`Find a family, facet, material (${TAXONOMY_COUNTS.materialCount}), or reference fragrance…`}
            className="search-input h-10 w-full rounded-lg border border-borderline bg-parchment/60 pl-3.5 pr-10 text-sm text-ink placeholder:text-stone-400 focus:border-ink focus:bg-white focus:outline-none sm:h-10 sm:pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-xs text-mutedink hover:text-ink sm:right-2.5 sm:h-auto sm:w-auto"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          )}

          {searchResults.length > 0 && (
            <div className="absolute z-30 mt-1.5 max-h-[min(18rem,calc(100vh-12rem))] w-full overflow-y-auto rounded-xl border border-borderline bg-white p-1.5 shadow-lg">
              {searchResults.map((res, idx) => {
                if (res.kind === "ref-family" || res.kind === "ref-sub") {
                  return (
                    <button
                      key={`ref-${idx}`}
                      type="button"
                      onClick={() => {
                        if (res.sub) {
                          onSelectSub(res.sub.ref);
                        } else {
                          onSelectFamily(res.family.id);
                        }
                        onSearchQueryChange("");
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-parchment"
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: FAMILY_PALETTE[res.family.id].base }}
                      />
                      <span className="truncate font-medium text-ink">{res.label}</span>
                      <span className="ml-auto flex-shrink-0 text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                        {res.badge}
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={`${res.sub.ref}:${res.material || ""}`}
                    type="button"
                    onClick={() => {
                      onSelectSub(res.sub.ref);
                      onSearchQueryChange("");
                    }}
                    className="flex min-h-11 w-full items-baseline gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-parchment"
                  >
                    <span
                      className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: SUB_PALETTE[res.sub.ref].base }}
                    />
                    <span className="font-medium text-ink">{res.sub.name}</span>
                    {res.material && (
                      <span className="text-xs text-mutedink">
                        {res.material}
                        {res.isObjectSmell && <em className="ml-1 opacity-75">accord</em>}
                      </span>
                    )}
                    <span className="ml-auto text-[10px] uppercase tracking-wider text-mutedink">
                      {res.family.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-6 xl:flex-row">
        <div className="w-full flex-shrink-0 xl:w-[720px]">
          <div className="wheel-card relative rounded-2xl border border-borderline bg-white p-3 shadow-sm">
            <div
              className="absolute left-3.5 top-3.5 z-10 transition-opacity duration-300"
              style={{
                opacity: focus.kind === "family" ? 1 : 0,
                pointerEvents: focus.kind === "family" ? "auto" : "none"
              }}
            >
              <button
                type="button"
                onClick={onResetWheel}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-borderline bg-parchment px-3 text-xs font-medium text-ink shadow-sm hover:bg-stone-200/70 sm:h-8"
              >
                ← Whole map
              </button>
            </div>

            <FragranceWheelSVG
              colorMode={colorMode}
              darkMode={theme === "dark"}
              focus={focus}
              selectedRef={selectedRef}
              hoverRef={hoverRef}
              hoverFamilyId={hoverFamilyId}
              descriptorHighlight={descriptorHighlight}
              bridgeRefs={bridgeRefs}
              referencesByTarget={referencesByTarget}
              hideEmpty={hideEmpty}
              hideEmptyFacets={hideEmptyFacets}
              onHoverSub={onHoverSub}
              onHoverFamily={onHoverFamily}
              onSelectSub={onSelectSub}
              onSelectFamily={onSelectFamily}
              onResetFocus={onResetWheel}
            />
          </div>

          <div className="mt-2.5 min-h-[2.75rem] px-2 text-center">
            {activeHoverSub ? (
              <>
                <p className="text-sm">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: FAMILY_PALETTE[activeHoverSub.family.id].base }}
                    />
                    {activeHoverSub.family.name}
                  </span>
                  <span className="mx-1.5 text-mutedink">·</span>
                  <span className="font-semibold text-ink">{activeHoverSub.sub.name}</span>
                </p>
                <p className="text-xs text-mutedink">{activeHoverSub.sub.note}</p>
              </>
            ) : activeHoverFamily ? (
              <>
                <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: FAMILY_PALETTE[activeHoverFamily.id].base }}
                  />
                  {activeHoverFamily.name}
                </p>
                <p className="text-xs text-mutedink">{activeHoverFamily.description}</p>
              </>
            ) : (
              <p className="text-xs text-mutedink">
                { /* 
                Inner band: {TAXONOMY_COUNTS.familyCount} families. <br />
                Outer band: {TAXONOMY_COUNTS.subfamilyCount} facets. <br />
                Click a family to zoom, or a facet to inspect and attach reference fragrances.
                */ }
              </p>
            )}
          </div>
        </div>

        <div className="w-full min-w-0 flex-1">
          {selectedSubEntry ? (
            <FacetInspector
              family={selectedSubEntry.family}
              sub={selectedSubEntry.sub}
              wants={wants}
              references={referencesByTarget[selectedSubEntry.sub.ref] || []}
              onAddReference={onAddReference}
              onRemoveReference={onRemoveReference}
              onUpdateReference={onUpdateReference}
              onEditReference={onEditReference}
              onToggleWant={onToggleWant}
              onSelectRef={onSelectSub}
              onSelectFamily={onSelectFamilyFromInspector}
              onOpenTarget={onOpenReferenceTarget}
              onOpenBrand={onOpenBrand}
              onClear={onClearSelectedRef}
            />
          ) : focusedFamilyObj ? (
            <FamilyInspector
              family={focusedFamilyObj}
              referencesByTarget={referencesByTarget}
              onAddReference={onAddReference}
              onRemoveReference={onRemoveReference}
              onUpdateReference={onUpdateReference}
              onEditReference={onEditReference}
              onSelectRef={onSelectSub}
              onOpenTarget={onOpenReferenceTarget}
              onOpenBrand={onOpenBrand}
              onClear={onClearFamilyFocus}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-borderline bg-white p-5 text-center shadow-sm sm:p-8">
              <h2 className="mt-3 font-editorial text-xl font-semibold text-ink">
                Pick a family or facet
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-mutedink">
                Select any wedge to attach reference fragrances
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                {WHEEL_FAMILIES.filter(({ family }) => !hideEmpty || hasFamilyReferences(family, referencesByTarget)).map(({ family }) => {
                  const totalRefs = new Set([
                    ...(referencesByTarget[`family:${family.id}`] || []).map(item => item.id),
                    ...family.subs.flatMap(sub =>
                      (referencesByTarget[sub.ref] || []).map(item => item.id)
                    )
                  ]).size;

                  return (
                    <button
                      key={family.id}
                      type="button"
                      onClick={() => onSelectFamily(family.id)}
                      onMouseEnter={() => onHoverFamily(family.id)}
                      onMouseLeave={() => onHoverFamily(null)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-parchment/50 px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-parchment"
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                        style={{
                          backgroundColor: FAMILY_PALETTE[family.id].base,
                          opacity: totalRefs > 0 ? 1 : 0.45
                        }}
                      />
                      {family.name}
                      {totalRefs > 0 && (
                        <span className="ml-0.5 rounded-full bg-ink px-1.5 py-0.2 text-[10px] text-white">
                          {totalRefs}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="pt-2" aria-hidden="true" />

      <DescriptorExplorer
        wants={wants}
        onToggleWant={onToggleWant}
        onClearWants={onClearWants}
        hits={descriptorHits}
        shownCount={shownHitCount}
        selectedRef={selectedRef}
        onSelectRef={onSelectSub}
      />

      <div className="pt-10" aria-hidden="true" />

      <footer className="space-y-3 border-t border-borderline pt-6">
        <p className="text-[11px] leading-relaxed text-mutedink pt-2">
          Families, facet boundaries and descriptor vocabulary derive from{" "}
          <a
            href={osmo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-ink"
          >
            {osmo.name}
          </a>{" "}
          v{osmo.version} by {osmo.author}, used under{" "}
          <a
            href={osmo.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-ink"
          >
            {osmo.license}
          </a>
          .<br />{" "}
          Fragrance wheel and facets derived from{" "}
          <a
            href={purefumez.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-ink"
          >
            {purefumez.name}
          </a>
          .
        </p>
      </footer>
    </>
  );
}
