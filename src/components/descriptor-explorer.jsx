    // =========================================================================
    // 7. BOTTOM MULTI-FACET DESCRIPTOR EXPLORER
    // =========================================================================

    const DESCRIPTOR_EXPLORER_TABS = [
      { id: "axes", label: "Axis words", types: ["axis"] },
      { id: "qualia", label: "Qualia & taste", types: ["qualia", "taste"] },
      { id: "effect", label: "Effect", types: ["effect"] },
      { id: "context", label: "State & scene", types: ["state", "scene"] }
    ];

    function DescriptorPillGroup({ items, type, wants, onToggleWant, hideUnused = false }) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {items
            .filter(item => !hideUnused || getDescriptorUsageCount(type, item.tag) > 0)
            .map(item => {
              const key = createDescriptorFilterKey(type, item.tag);
              return (
                <TogglePill
                  key={item.tag}
                  title={item.means}
                  label={item.tag}
                  count={getDescriptorUsageCount(type, item.tag)}
                  active={wants.has(key)}
                  onClick={() => onToggleWant(key)}
                />
              );
            })}
        </div>
      );
    }

    function DescriptorExplorer({ wants, onToggleWant, onClearWants, hits, shownCount, selectedRef, onSelectRef }) {
      const [activeTab, setActiveTab] = useState("axes");
      const hasWants = wants.size > 0;
      const selectedDescriptors = DESCRIPTOR_EXPLORER_TABS.map(tab => {
        const descriptors = [];
        for (const key of wants) {
          const descriptor = parseDescriptorFilterKey(key);
          if (!descriptor || !tab.types.includes(descriptor.type)) continue;

          const axis = descriptor.type === "axis" ? AXES.find(item => item.id === descriptor.id) : null;
          const label = axis
            ? `${axis.label}: ${axis.lexicon[axisScoreIndex(descriptor.score)]}`
            : ["taste", "state", "scene"].includes(descriptor.type)
              ? `${descriptor.type[0].toUpperCase()}${descriptor.type.slice(1)}: ${descriptor.id}`
              : descriptor.id;
          descriptors.push({ key, label });
        }
        return { ...tab, descriptors };
      }).filter(tab => tab.descriptors.length > 0);
      const selectedCounts = new Map(selectedDescriptors.map(tab => [tab.id, tab.descriptors.length]));

      return (
        <div className="rounded-2xl border border-borderline bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderline px-5 py-3.5">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-ink">Descriptors</h3>
              <p className="text-xs text-mutedink">
                Filter by sensory vocabulary — axis words rank by nearness, tags filter outright.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {hasWants && (
                <>
                  <span className="text-xs font-medium text-mutedink">
                    {hits.length} {hits.length === 1 ? "facet" : "facets"}
                  </span>
                  <button
                    type="button"
                    onClick={onClearWants}
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-ink hover:bg-parchment"
                  >
                    Clear
                  </button>
                </>
              )}
              <div className="inline-flex w-max max-w-full overflow-x-auto rounded-xl bg-parchment p-1">
                {DESCRIPTOR_EXPLORER_TABS.map(tab => {
                  const selectedCount = selectedCounts.get(tab.id) || 0;
                  return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs transition-all ${activeTab === tab.id
                          ? "bg-white text-ink shadow-sm"
                          : "text-mutedink hover:text-ink"
                          }`}
                      >
                        <span className={selectedCount > 0 ? "font-bold text-ink" : "font-medium"}>
                          {tab.label}
                        </span>
                        {selectedCount > 0 && (
                          <span className="ml-1.5 rounded-full bg-ink/10 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                            {selectedCount}
                          </span>
                        )}
                      </button>
                    );
                })}
              </div>
            </div>
          </div>

          <div className="p-5">
            {activeTab === "axes" && (
              <div className="space-y-2">
                {AXES.map(axis => (
                  <div key={axis.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span
                      className="w-24 flex-shrink-0 text-[10px] font-semibold uppercase tracking-wider text-mutedink"
                      title={`${axis.means} Not: ${axis.notConfusedWith}`}
                    >
                      {axis.label}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {axis.lexicon.map((word, idx) => {
                        const score = axisScoreFromIndex(idx);
                        const key = createDescriptorFilterKey("axis", axis.id, score);
                        const active = wants.has(key);
                        const stepColor = AXIS_STEP_COLORS[idx];
                        return (
                          <TogglePill
                            key={word}
                            label={word}
                            active={active}
                            onClick={() => onToggleWant(key)}
                            style={
                              active
                                ? { backgroundColor: stepColor, borderColor: stepColor, color: getContrastInk(stepColor), fontWeight: 600 }
                                : { borderColor: `${stepColor}88` }
                            }
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "qualia" && (
              <div>
                <DescriptorPillGroup
                  items={QUALIA}
                  type="qualia"
                  wants={wants}
                  onToggleWant={onToggleWant}
                />
                <p className="mb-2 mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                  Taste — borrowed gustatory language
                </p>
                <DescriptorPillGroup
                  items={TASTE}
                  type="taste"
                  wants={wants}
                  onToggleWant={onToggleWant}
                />
              </div>
            )}

            {activeTab === "effect" && (
              <DescriptorPillGroup
                items={EFFECTS}
                type="effect"
                wants={wants}
                onToggleWant={onToggleWant}
              />
            )}

            {activeTab === "context" && (
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                  State
                </p>
                <DescriptorPillGroup
                  items={STATES}
                  type="state"
                  wants={wants}
                  onToggleWant={onToggleWant}
                  hideUnused
                />
                <p className="mb-2 mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                  Scene
                </p>
                <DescriptorPillGroup
                  items={SCENES}
                  type="scene"
                  wants={wants}
                  onToggleWant={onToggleWant}
                  hideUnused
                />
              </div>
            )}
          </div>

          {hasWants && (
            <div className="border-t border-borderline px-5 py-3.5">
              {selectedDescriptors.length > 0 && (
                <div className="mb-3 space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                    Selected descriptors
                  </p>
                  {selectedDescriptors.map(group => (
                    <div key={group.id} className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-ink">
                        {group.label} <span className="font-semibold text-mutedink">({group.descriptors.length})</span>
                      </span>
                      {group.descriptors.map(descriptor => (
                        <button
                          key={descriptor.key}
                          type="button"
                          onClick={() => onToggleWant(descriptor.key)}
                          aria-label={`Remove ${descriptor.label} filter`}
                          title={`Remove ${descriptor.label} filter`}
                          className="inline-flex items-center gap-1 rounded-full border border-borderline bg-parchment/60 px-2.5 py-1 text-xs text-ink hover:border-ink/40 hover:bg-parchment"
                        >
                          {descriptor.label}
                          <span aria-hidden="true" className="text-mutedink">×</span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {hits.length === 0 ? (
                <p className="text-sm text-mutedink">
                  No single facet carries all selected descriptors simultaneously — drop a filter.
                </p>
              ) : (
                <>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                    {shownCount < hits.length ? `Closest ${shownCount} of ${hits.length}` : `${hits.length} matching`}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {hits.slice(0, shownCount).map(item => (
                      <button
                        key={item.sub.ref}
                        type="button"
                        onClick={() => onSelectRef(item.sub.ref)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors hover:bg-parchment ${selectedRef === item.sub.ref ? "border-ink font-semibold" : "border-borderline"
                          }`}
                      >
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: SUB_PALETTE[item.sub.ref].base }}
                        />
                        {item.sub.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      );
    }
