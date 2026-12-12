    // =========================================================================
    // 6. INSPECTOR PANELS (FACET & FAMILY)
    // =========================================================================

    function SectionHeading({ children, hint }) {
      return (
        <h4 className="mt-5 flex items-baseline gap-2 border-t border-borderline pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
          {children}
          {hint && (
            <span className="font-normal normal-case tracking-normal opacity-75">
              {hint}
            </span>
          )}
        </h4>
      );
    }

    function DescriptorPill({ label, active, onClick, title }) {
      const baseClass =
        "rounded-full border px-2.5 py-0.5 text-xs transition-colors " +
        (active
          ? "border-ink bg-ink text-white"
          : "border-borderline text-mutedink hover:border-ink/40 hover:text-ink");
      return onClick ? (
        <ToggleButton
          variant="custom"
          onClick={onClick}
          title={title}
          active={!!active}
          className="rounded-full border px-2.5 py-0.5 text-xs transition-colors"
          activeClassName="border-ink bg-ink text-white"
          inactiveClassName="border-borderline text-mutedink hover:border-ink/40 hover:text-ink"
        >
          {label}
        </ToggleButton>
      ) : (
        <span className={baseClass}>{label}</span>
      );
    }

    function TogglePill({ label, count, active, onClick, title, style }) {
      return (
        <ToggleButton
          onClick={onClick}
          title={title}
          active={active}
          variant="custom"
          className="rounded-full border px-2.5 py-1 text-xs transition-colors"
          activeClassName={style ? "" : "border-ink bg-ink text-white"}
          inactiveClassName={style ? "" : "border-borderline text-mutedink hover:border-ink/40 hover:text-ink"}
          style={style}
        >
          {label}
          {count !== undefined && <span className="ml-1 opacity-50">{count}</span>}
        </ToggleButton>
      );
    }

    function AxisScoreRow({ axisIndex, score, active, onToggle }) {
      const axis = AXES[axisIndex];
      const scoreIndex = axisScoreIndex(score);
      const pct = (Math.abs(score) / AXIS_SCORE_MAX) * 50;
      return (
        <div className="grid grid-cols-[5.75rem_1fr_5.5rem] items-center gap-2">
          <span
            className="truncate text-[10px] uppercase tracking-wider text-mutedink"
            title={`${axis.means} — Not to be confused with: ${axis.notConfusedWith}`}
          >
            {axis.label}
          </span>
          <div className="relative h-2 rounded-sm border border-borderline bg-parchment">
            <span className="absolute inset-y-[-2px] left-1/2 w-px bg-stone-300" />
            {score !== 0 && (
              <span
                className="absolute inset-y-0 rounded-[2px]"
                style={{
                  left: `${score < 0 ? 50 - pct : 50}%`,
                  width: `${pct}%`,
                  backgroundColor: AXIS_STEP_COLORS[scoreIndex]
                }}
              />
            )}
          </div>
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={active}
            title={`Filter facets near "${axis.lexicon[scoreIndex]}"`}
            className={`text-right text-xs transition-colors hover:underline ${active
              ? "font-semibold text-ink"
              : score === 0
                ? "text-stone-400"
                : "text-ink/85"
              }`}
          >
            {axis.lexicon[scoreIndex]}
          </button>
        </div>
      );
    }

    function FacetInspector({
      family,
      sub,
      wants,
      references,
      onAddReference,
      onRemoveReference,
      onUpdateReference,
      onEditReference,
      onToggleWant,
      onSelectRef,
      onSelectFamily,
      onOpenTarget,
      onOpenBrand,
      onClear
    }) {
      const bridges = BRIDGES.filter(b => b.a === sub.ref || b.b === sub.ref).map(b => ({
        other: b.a === sub.ref ? b.b : b.a,
        because: b.because
      }));
      const accords = CLASSICAL_ACCORDS.filter(c => c.of.includes(sub.ref));
      const neighbors = useMemo(() => {
        const idx = WHEEL_SUBS.findIndex(w => w.ref === sub.ref);
        const len = WHEEL_SUBS.length;
        return [WHEEL_SUBS[(idx - 1 + len) % len], WHEEL_SUBS[(idx + 1) % len]];
      }, [sub.ref]);

      return (
        <div
          className="rounded-2xl border border-borderline bg-white p-5 shadow-sm"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-3">
            <div className="min-w-0">
              <FamilyFacetChip
                family={family}
                variant="plain"
                onClick={() => onSelectFamily(family.id)}
                className="text-[10px] font-semibold uppercase tracking-[0.18em] hover:text-ink hover:underline"
              />
              <h2 className="mt-1 font-editorial text-2xl font-semibold tracking-tight text-ink">
                {sub.name}
              </h2>
              <p className="mt-1 text-sm text-mutedink">{sub.note}</p>
            </div>
            <button
              type="button"
              onClick={onClear}
              aria-label="Close facet panel"
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-borderline text-mutedink hover:bg-parchment hover:text-ink"
            >
              ✕
            </button>
          </div>

          {sub.state.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {sub.state.map(st => (
                <DescriptorPill
                  key={st}
                  label={st}
                  active={wants.has(createDescriptorFilterKey("state", st))}
                  onClick={() => onToggleWant(createDescriptorFilterKey("state", st))}
                />
              ))}
            </div>
          )}

          <div className="max-h-[66vh] space-y-4 overflow-y-auto pr-1">
            {/* Reference Fragrances Section */}
            <ReferenceFragranceSection
              targetKey={sub.ref}
              targetLabel={sub.name}
              references={references}
              onAddReference={onAddReference}
              onRemoveReference={onRemoveReference}
              onUpdateReference={onUpdateReference}
              onEditReference={onEditReference}
              onOpenTarget={onOpenTarget}
              onOpenBrand={onOpenBrand}
            />

            {/* 10 Bipolar Perception Axes */}
            <div>
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                Perception{" "}
                <span className="font-normal normal-case tracking-normal opacity-75">
                  — scored across 10 bipolar axes
                </span>
              </h4>
              <div className="mt-2.5 space-y-1.5">
                {AXIS_IDS.map((axId, idx) => (
                  <AxisScoreRow
                    key={axId}
                    axisIndex={idx}
                    score={sub.scores[idx]}
                    active={wants.has(createDescriptorFilterKey("axis", axId, sub.scores[idx]))}
                    onToggle={() => onToggleWant(createDescriptorFilterKey("axis", axId, sub.scores[idx]))}
                  />
                ))}
              </div>
            </div>

            {/* Qualia & Taste */}
            {(sub.qualia.length > 0 || sub.taste.length > 0) && (
              <div>
                <SectionHeading hint="— tactile & gustatory vocabulary">Qualia & Taste</SectionHeading>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    ...sub.qualia.map(tag => ({ tag, type: "qualia" })),
                    ...sub.taste.map(tag => ({ tag, type: "taste" }))
                  ].map(({ tag, type }) => (
                    <DescriptorPill
                      key={`${type}:${tag}`}
                      label={tag}
                      active={wants.has(createDescriptorFilterKey(type, tag))}
                      onClick={() => onToggleWant(createDescriptorFilterKey(type, tag))}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Effects */}
            {sub.effects.length > 0 && (
              <div>
                <SectionHeading hint="— psychological register">Effect</SectionHeading>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sub.effects.map(eff => (
                    <DescriptorPill
                      key={eff}
                      label={eff}
                      active={wants.has(createDescriptorFilterKey("effect", eff))}
                      onClick={() => onToggleWant(createDescriptorFilterKey("effect", eff))}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Scenes */}
            {sub.scenes.length > 0 && (
              <div>
                <SectionHeading>Scene</SectionHeading>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sub.scenes.map(sc => (
                    <DescriptorPill
                      key={sc}
                      label={sc}
                      active={wants.has(createDescriptorFilterKey("scene", sc))}
                      onClick={() => onToggleWant(createDescriptorFilterKey("scene", sc))}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Color Associations */}
            <div>
              <SectionHeading hint="— synesthetic palette">Color Association</SectionHeading>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sub.colorAssociation.map(ca => (
                  <span
                    key={ca.color}
                    className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-parchment px-2.5 py-0.5 text-xs text-mutedink"
                  >
                    <span
                      className="inline-block h-2.5 w-3.5 rounded-[2px] border border-black/10"
                      style={{ backgroundColor: SWATCH_COLORS[ca.color] || "#ccc" }}
                    />
                    {ca.color} · {ca.weight}
                  </span>
                ))}
              </div>
            </div>

            {/* Materials */}
            <div>
              <SectionHeading hint={`— ${sub.materials.length} raw materials`}>Materials</SectionHeading>
              {sub.materials.length === 0 ? (
                <p className="mt-2 text-xs text-mutedink">
                  No single isolated material — defined by the reference accords below.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sub.materials.map(mat => (
                    <span
                      key={mat}
                      className="rounded-lg border border-borderline bg-white px-2.5 py-0.5 text-xs text-ink"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Object Smells */}
            {sub.objectSmells.length > 0 && (
              <div>
                <SectionHeading hint="— reference accords & benchmarks">Smells Like</SectionHeading>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sub.objectSmells.map(obj => (
                    <span
                      key={obj}
                      className="rounded-lg bg-parchment px-2.5 py-0.5 text-xs text-mutedink"
                    >
                      {obj}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Bridges */}
            <div>
              <SectionHeading hint="— cross-wheel molecular links">Bridges</SectionHeading>
              {bridges.length === 0 ? (
                <p className="mt-2 text-xs text-mutedink">None recorded.</p>
              ) : (
                <div className="mt-1 divide-y divide-borderline">
                  {bridges.map(({ other, because }) => {
                    const target = SUB_LOOKUP[other];
                    return (
                      <button
                        key={other}
                        type="button"
                        onClick={() => onSelectRef(other)}
                        className="flex w-full items-center gap-2 py-2 text-left text-xs hover:text-ink"
                      >
                        <span className="text-mutedink">⇄</span>
                        <span
                          className="h-2 w-2 flex-shrink-0 rounded-full"
                          style={{ backgroundColor: SUB_PALETTE[other]?.base || "#aaa" }}
                        />
                        <span className="font-semibold text-ink">{target.sub.name}</span>
                        <span className="truncate text-mutedink">— {because}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Classical Accords */}
            <div>
              <SectionHeading>Built Into</SectionHeading>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {accords.length === 0 ? (
                  <p className="text-xs text-mutedink">No classical accord recorded.</p>
                ) : (
                  accords.map(acc => (
                    <span
                      key={acc.name}
                      title={acc.note}
                      className="rounded-lg bg-parchment px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {acc.name}
                      {acc.since ? ` · ${acc.since}` : ""}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Ring Neighbors */}
            <div>
              <SectionHeading hint="— adjacent transitions on the wheel">On the Ring</SectionHeading>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                {neighbors.map((nb, i) => (
                  <React.Fragment key={nb.ref}>
                    {i === 1 && <span className="text-mutedink">·</span>}
                    <button
                      type="button"
                      onClick={() => onSelectRef(nb.ref)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-white px-2.5 py-1 hover:bg-parchment"
                    >
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: SUB_PALETTE[nb.ref].base }}
                      />
                      {nb.sub.name}
                    </button>
                  </React.Fragment>
                ))}
              </div>
              <p className="mt-3 text-xs italic text-mutedink">
                Seam into {family.name}: {family.seamIn}
              </p>
            </div>
          </div>
        </div>
      );
    }

    function FamilyInspector({
      family,
      referencesByTarget,
      onAddReference,
      onRemoveReference,
      onUpdateReference,
      onEditReference,
      onSelectRef,
      onOpenTarget,
      onOpenBrand,
      onClear
    }) {
      const familyKey = `family:${family.id}`;
      const familyRefsById = new Map();
      for (const item of referencesByTarget[familyKey] || []) {
        familyRefsById.set(item.id, item);
      }
      for (const sub of family.subs) {
        for (const item of referencesByTarget[sub.ref] || []) {
          familyRefsById.set(item.id, item);
        }
      }
      const familyRefs = [...familyRefsById.values()];

      return (
        <div className="rounded-2xl border border-borderline bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3 pb-3">
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 font-editorial text-2xl font-semibold tracking-tight text-ink">
                <span
                  className="inline-block h-3.5 w-3.5 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: FAMILY_PALETTE[family.id].base }}
                />
                {family.name}
              </h2>
              <p className="mt-1.5 text-sm text-mutedink">{family.description}</p>
              <p className="mt-1.5 text-xs italic text-mutedink">Seam in: {family.seamIn}</p>
            </div>
            <button
              type="button"
              onClick={onClear}
              aria-label="Zoom out to whole map"
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-mutedink hover:bg-parchment hover:text-ink"
            >
              ✕
            </button>
          </div>

          <div className="max-h-[66vh] space-y-4 overflow-y-auto pr-1">
            {/* Family-level and Facet-associated Reference Fragrances */}
            <ReferenceFragranceSection
              targetKey={familyKey}
              targetLabel={`${family.name} Family`}
              references={familyRefs}
              onAddReference={onAddReference}
              onRemoveReference={onRemoveReference}
              onUpdateReference={onUpdateReference}
              onEditReference={onEditReference}
              onOpenTarget={onOpenTarget}
              onOpenBrand={onOpenBrand}
            />

            {/* Facets List */}
            <div>
              <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                Facets ({family.subs.length})
              </h4>
              <div className="space-y-2">
                {family.subs.map(sub => {
                  const subRefCount = (referencesByTarget[sub.ref] || []).length;
                  return (
                    <button
                      key={sub.ref}
                      type="button"
                      onClick={() => onSelectRef(sub.ref)}
                      className="block w-full rounded-xl border border-borderline bg-parchment/40 p-3 text-left transition-colors hover:bg-parchment"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                          style={{
                            backgroundColor: SUB_PALETTE[sub.ref].base,
                            opacity: subRefCount > 0 ? 1 : 0.45
                          }}
                        />
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink" title={sub.name}>
                          {sub.name}
                        </span>
                        {subRefCount > 0 && (
                          <span className="flex-shrink-0 rounded-full bg-ink px-2 py-0.5 text-[10px] font-medium text-white">
                            {subRefCount}
                          </span>
                        )}
                        <span className="ml-auto flex-shrink-0 text-[11px] text-mutedink">
                          {sub.materials.length} materials
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-mutedink">{sub.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }
