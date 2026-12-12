    // =========================================================================
    // 7. BOTTOM MULTI-FACET DESCRIPTOR EXPLORER
    // =========================================================================

    const DESCRIPTOR_EXPLORER_TABS = [
      { id: "axes", label: "Axis words" },
      { id: "qualia", label: "Qualia & taste" },
      { id: "effect", label: "Effect" },
      { id: "context", label: "State & scene" }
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
                {DESCRIPTOR_EXPLORER_TABS.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-all ${activeTab === tab.id
                      ? "bg-white text-ink shadow-sm"
                      : "text-mutedink hover:text-ink"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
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
