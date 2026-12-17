    // =========================================================================
    // 5. REFERENCE FRAGRANCE MANAGER (PARFUMO & FRAGRANTICA)
    // =========================================================================

    function getReferenceTargetKeys(item) {
      if (!item) return [];
      const explicitTargetKeys = Array.isArray(item.targetKeys)
        ? item.targetKeys
        : [];
      const secondaryTargetKeys = Array.isArray(item.secondaryTargetKeys)
        ? item.secondaryTargetKeys
        : [];
      const facetRefs = Array.isArray(item.facetRefs)
        ? item.facetRefs
        : [];
      const familyIds = Array.isArray(item.familyIds)
        ? item.familyIds
        : [];
      return [...new Set([
        item.targetKey,
        ...explicitTargetKeys,
        ...secondaryTargetKeys,
        ...facetRefs,
        ...familyIds.map(id => `family:${id}`)
      ].filter(key => typeof key === "string" && (key.startsWith("family:") || SUB_LOOKUP[key])))];
    }

    function getReferenceIdentityKey(item) {
      const normalize = value => String(value || "")
        .normalize("NFKC")
        .trim()
        .replace(/\s+/g, " ")
        .toLocaleLowerCase();
      const name = normalize(item?.name);
      if (!name) return `id:${item?.id || ""}`;
      return `${normalize(item?.brand)}::${name}`;
    }

    function mergeDuplicateReferences(items) {
      const mergedByIdentity = new Map();
      for (const item of Array.isArray(items) ? items : []) {
        if (!item || typeof item !== "object") continue;
        const key = getReferenceIdentityKey(item);
        const current = mergedByIdentity.get(key);
        if (!current) {
          mergedByIdentity.set(key, {
            ...item,
            concentration: normalizeConcentration(item.concentration)
          });
          continue;
        }

        const targetKeys = [...new Set([
          ...getReferenceTargetKeys(current),
          ...getReferenceTargetKeys(item)
        ])];
        const targetKey = targetKeys.includes(current.targetKey)
          ? current.targetKey
          : (targetKeys[0] || "");
        const notes = { ...(item.notes || {}), ...(current.notes || {}) };
        for (const tier of ["top", "heart", "base", "all"]) {
          notes[tier] = [...new Set([
            ...(Array.isArray(current.notes?.[tier]) ? current.notes[tier] : []),
            ...(Array.isArray(item.notes?.[tier]) ? item.notes[tier] : [])
          ])];
        }

        mergedByIdentity.set(key, {
          ...item,
          ...current,
          targetKey,
          targetKeys,
          familyIds: [...new Set(targetKeys
            .filter(target => target.startsWith("family:"))
            .map(target => target.slice("family:".length)))],
          facetRefs: targetKeys.filter(target => SUB_LOOKUP[target]),
          secondaryTargetKeys: targetKeys.filter(target => target !== targetKey),
          brand: current.brand || item.brand || "",
          concentration: normalizeConcentration(current.concentration) || normalizeConcentration(item.concentration),
          url: current.url || item.url || "",
          source: current.source || item.source || "",
          imageUrl: current.imageUrl || item.imageUrl || "",
          notes,
          addedAt: current.addedAt || item.addedAt
        });
      }
      return [...mergedByIdentity.values()];
    }

    function filterReferencesByGender(items, genderFilters) {
      const list = Array.isArray(items) ? items : [];
      const selectedGenders = Array.isArray(genderFilters) ? genderFilters : [];
      return list.filter(item => selectedGenders.includes(item.gender || "Unisex"));
    }

    function getConcentrationSortIndex(value) {
      const normalizedValue = String(value || "").trim().replace(/\s+/g, " ");
      return CONCENTRATIONS.findIndex(concentration =>
        concentration.localeCompare(normalizedValue, undefined, { sensitivity: "base" }) === 0
      );
    }

    function buildReferencesByTarget(items) {
      const map = {};
      for (const item of Array.isArray(items) ? items : []) {
        for (const targetKey of getReferenceTargetKeys(item)) {
          if (!map[targetKey]) map[targetKey] = [];
          map[targetKey].push(item);
        }
      }
      return map;
    }

    function getReferenceFamilies(item) {
      const familyIds = new Set();
      for (const key of getReferenceTargetKeys(item)) {
        if (key.startsWith("family:")) {
          familyIds.add(key.replace("family:", ""));
        } else {
          const entry = SUB_LOOKUP[key];
          if (entry) familyIds.add(entry.family.id);
        }
      }
      return FAMILIES.filter(family => familyIds.has(family.id));
    }

    function getReferenceTaxonomyEntries(item) {
      const familyEntries = getReferenceFamilies(item);
      const facetEntries = getReferenceTargetKeys(item)
        .map(key => SUB_LOOKUP[key])
        .filter(Boolean);
      const orphanFacetEntries = facetEntries.filter(
        entry => !familyEntries.some(family => family.id === entry.family.id)
      );
      return { familyEntries, facetEntries, orphanFacetEntries };
    }

    function removeTargetKeyFromReference(item, keyToRemove) {
      if (!item || !keyToRemove) return item;
      const currentKeys = getReferenceTargetKeys(item);
      const removedFamilyId = keyToRemove.startsWith("family:")
        ? keyToRemove.slice("family:".length)
        : null;

      const shouldKeepKey = key => {
        if (key === keyToRemove) return false;
        if (removedFamilyId && SUB_LOOKUP[key]?.family.id === removedFamilyId) return false;
        return true;
      };

      const remainingTargetKeys = currentKeys.filter(shouldKeepKey);
      const remainingFamilyIds = (Array.isArray(item.familyIds) ? item.familyIds : [])
        .filter(id => id !== removedFamilyId);
      const remainingFacetRefs = (Array.isArray(item.facetRefs) ? item.facetRefs : [])
        .filter(shouldKeepKey);
      const remainingSecondaryKeys = (Array.isArray(item.secondaryTargetKeys) ? item.secondaryTargetKeys : [])
        .filter(shouldKeepKey);

      const fallbackFacet = remainingFacetRefs[0] || remainingTargetKeys.find(key => SUB_LOOKUP[key]);
      const fallbackFamily = remainingFamilyIds[0]
        ? `family:${remainingFamilyIds[0]}`
        : remainingTargetKeys.find(key => key.startsWith("family:"));
      const nextTargetKey =
        shouldKeepKey(item.targetKey) && (SUB_LOOKUP[item.targetKey] || item.targetKey?.startsWith("family:"))
          ? item.targetKey
          : (fallbackFacet || fallbackFamily || "");

      return {
        ...item,
        targetKey: nextTargetKey,
        targetKeys: remainingTargetKeys,
        familyIds: remainingFamilyIds,
        facetRefs: remainingFacetRefs,
        secondaryTargetKeys: remainingSecondaryKeys.filter(key => key !== nextTargetKey)
      };
    }

    function formatReferenceForJsonDb(item) {
      const targetKeys = getReferenceTargetKeys(item);
      const familyIds = getReferenceFamilies(item).map(family => family.id);
      const facetRefs = targetKeys.filter(key => SUB_LOOKUP[key]);
      return {
        id: item.id,
        name: item.name,
        brand: item.brand || "",
        gender: item.gender || "Unisex",
        concentration: normalizeConcentration(item.concentration),
        familyIds,
        facetRefs,
        source: item.source || "Parfumo",
        url: item.url || "",
        imageUrl: item.imageUrl || "",
        notes: item.notes || { top: [], heart: [], base: [], all: [] },
        addedAt: item.addedAt || new Date().toISOString()
      };
    }

    function parseReferenceNotes(value) {
      return [...new Set(value.split(",").map(note => note.trim()).filter(Boolean))];
    }

    function normalizeReferenceImport(parsed, fallbackTargetKey) {
      const list = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === "object" && Array.isArray(parsed.references)
          ? parsed.references
          : [parsed];
      const fallbackTargetKeys = Array.isArray(fallbackTargetKey)
        ? fallbackTargetKey
        : fallbackTargetKey
          ? [fallbackTargetKey]
          : [];
      const normalized = list
        .map(item => {
          if (!item || typeof item !== "object") return null;
          if (!item.name) return null;

          const hasCanonicalLists = Array.isArray(item.familyIds) || Array.isArray(item.facetRefs);
          const hasExplicitTargetKeys = Array.isArray(item.targetKeys);

          const facetRefs = Array.isArray(item.facetRefs)
            ? [...new Set(item.facetRefs.filter(key => typeof key === "string" && SUB_LOOKUP[key]))]
            : [];
          const familyIds = Array.isArray(item.familyIds)
            ? [...new Set(item.familyIds.filter(id => typeof id === "string" && FAMILIES.some(family => family.id === id)))]
            : [];

          let targetKey = "";
          let targetKeys = [];
          let secondaryTargetKeys = [];

          if (hasCanonicalLists) {
            targetKeys = [...new Set([
              ...familyIds.map(id => `family:${id}`),
              ...facetRefs
            ])];
            targetKey = facetRefs[0] || (familyIds[0] ? `family:${familyIds[0]}` : "");
            secondaryTargetKeys = facetRefs.filter(ref => ref !== targetKey);
          } else {
            let legacyTargetKey =
              item.targetKey ||
              item.facetRef ||
              item.subfamilyRef ||
              (item.familyId ? `family:${item.familyId}` : null);
            const legacySecondary = Array.isArray(item.secondaryTargetKeys)
              ? [...new Set(item.secondaryTargetKeys.filter(key => typeof key === "string" && SUB_LOOKUP[key] && key !== legacyTargetKey))]
              : [];
            const explicitTargetKeys = hasExplicitTargetKeys
              ? item.targetKeys.filter(key => typeof key === "string" && (key.startsWith("family:") || SUB_LOOKUP[key]))
              : [];
            const hasJsonTaxonomy =
              Boolean(legacyTargetKey) ||
              explicitTargetKeys.length > 0 ||
              legacySecondary.length > 0;
            targetKeys = [...new Set([
              legacyTargetKey,
              ...explicitTargetKeys,
              ...legacySecondary,
              ...(hasJsonTaxonomy ? [] : fallbackTargetKeys)
            ].filter(key => typeof key === "string" && (key.startsWith("family:") || SUB_LOOKUP[key])))];
            targetKey = legacyTargetKey && targetKeys.includes(legacyTargetKey)
              ? legacyTargetKey
              : (targetKeys[0] || "");
            secondaryTargetKeys = legacySecondary.filter(key => key !== targetKey);
          }

          const url = typeof item.url === "string" ? item.url : "";
          const genderValue = typeof item.gender === "string" ? item.gender.trim().toLowerCase() : "";
          const gender =
            genderValue === "masculine" || genderValue === "male"
              ? "Masculine"
              : genderValue === "feminine" || genderValue === "female"
                ? "Feminine"
                : "Unisex";
          const rawNotes = typeof item.notes === "string"
            ? { all: item.notes }
            : item.notes && typeof item.notes === "object"
              ? item.notes
              : {};
          const toNoteList = value => (Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [])
            .map(note => typeof note === "string" ? note.trim() : "")
            .filter(Boolean);
          const topNotes = toNoteList(rawNotes.top);
          const heartNotes = toNoteList(rawNotes.heart);
          const baseNotes = toNoteList(rawNotes.base);
          const notes = {
            ...rawNotes,
            top: topNotes,
            heart: heartNotes,
            base: baseNotes,
            all: [...new Set([...toNoteList(rawNotes.all), ...topNotes, ...heartNotes, ...baseNotes])]
          };
          return {
            id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            targetKey,
            targetKeys,
            familyIds,
            facetRefs,
            secondaryTargetKeys,
            url,
            source: item.source || detectSourcePlatform(url) || "Parfumo",
            name: item.name,
            brand: item.brand || "",
            gender,
            concentration: normalizeConcentration(item.concentration),
            imageUrl: item.imageUrl || item.src || "",
            notes,
            addedAt: item.addedAt || new Date().toISOString()
          };
        })
        .filter(Boolean);

      return { normalized, skippedCount: list.length - normalized.length };
    }

    function ReferenceFacetPills({
      item,
      onOpenTarget,
      onUpdateReference,
      removable = true,
      compact = false,
      separateFamilies = true
    }) {
      const { familyEntries, facetEntries, orphanFacetEntries } =
        getReferenceTaxonomyEntries(item);

      if (familyEntries.length === 0 && facetEntries.length === 0) {
        return <span className="text-[10px] italic text-mutedink">Unclassified</span>;
      }

      const items = familyEntries.flatMap(family => [
        { family },
        ...facetEntries
          .filter(entry => entry.family.id === family.id)
          .map(({ sub }) => ({ family, sub }))
      ]).concat(orphanFacetEntries);

      return (
        <FamilyFacetChipList
          items={items}
          compact={compact}
          showType={!compact}
          separateFamilies={separateFamilies}
          onOpenTarget={onOpenTarget}
          onRemove={removable
            ? entry => {
              const targetKey = entry.sub ? entry.sub.ref : `family:${entry.family.id}`;
              onUpdateReference(removeTargetKeyFromReference(item, targetKey));
            }
            : undefined}
        />
      );
    }

    function ReferenceFragranceSection({ targetKey, targetLabel, references, onAddReference, onRemoveReference, onUpdateReference, onEditReference, onOpenTarget, onOpenBrand }) {
      const [urlInput, setUrlInput] = useState("");
      const [loading, setLoading] = useState(false);
      const [statusMsg, setStatusMsg] = useState(null);
      const [facetSelections, setFacetSelections] = useState({});
      const [facetQueries, setFacetQueries] = useState({});
      const [facetAddOpen, setFacetAddOpen] = useState({});
      const [facetPickerOpen, setFacetPickerOpen] = useState({});
      const [editingId, setEditingId] = useState(null);
      const [editName, setEditName] = useState("");
      const [editBrand, setEditBrand] = useState("");
      const [editGender, setEditGender] = useState("Unisex");
      const [editConcentration, setEditConcentration] = useState("");
      const [editImage, setEditImage] = useState("");
      const [editNotesText, setEditNotesText] = useState("");

      async function handleFetch(e, pastedInput) {
        e?.preventDefault();
        const input = (pastedInput ?? urlInput).trim();
        if (!input) return;
        setLoading(true);
        setStatusMsg(null);
        try {
          if (input.startsWith("{") || input.startsWith("[")) {
            const { normalized, skippedCount } = normalizeReferenceImport(JSON.parse(input), targetKey);
            const uniqueReferences = mergeDuplicateReferences(normalized);
            if (uniqueReferences.length === 0) {
              throw new Error("No valid fragrance entries found in the JSON.");
            }
            uniqueReferences.forEach(onAddReference);
            setStatusMsg({
              type: skippedCount ? "warn" : "ok",
              text: `Imported ${uniqueReferences.length} fragrance${uniqueReferences.length === 1 ? "" : "s"} from JSON${skippedCount
                ? `; skipped ${skippedCount} entr${skippedCount === 1 ? "y" : "ies"} without a fragrance name.`
                : "."
                }`
            });
          } else {
            const extracted = await fetchAndParseFragranceUrl(input);
            onAddReference({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              targetKey,
              targetKeys: targetKey ? [targetKey] : [],
              familyIds: targetKey?.startsWith("family:") ? [targetKey.slice("family:".length)] : [],
              facetRefs: SUB_LOOKUP[targetKey] ? [targetKey] : [],
              secondaryTargetKeys: [],
              url: extracted.url,
              source: extracted.source,
              name: extracted.name,
              brand: extracted.brand,
              gender: "Unisex",
              concentration: normalizeConcentration(extracted.concentration),
              imageUrl: extracted.imageUrl,
              notes: extracted.notes,
              addedAt: new Date().toISOString()
            });
            if (extracted.partialFallback) {
              setStatusMsg({
                type: "warn",
                text: `Added "${extracted.name}" from ${extracted.source}. Site bot protection limited note scraping — use the card's edit control to refine notes if needed.`
              });
            } else {
              setStatusMsg({
                type: "ok",
                text: `Pulled "${extracted.name}" (${extracted.notes.all.length} notes) directly from ${extracted.source}.`
              });
            }
          }
          setUrlInput("");
        } catch (err) {
          setStatusMsg({
            type: "err",
            text:
              input.startsWith("{") || input.startsWith("[")
                ? `Could not import JSON: ${err.message || "invalid format."}`
                : err.message || "Could not parse fragrance link."
          });
        } finally {
          setLoading(false);
        }
      }

      function startEditing(item) {
        setEditingId(item.id);
        setEditName(item.name);
        setEditBrand(item.brand);
        setEditGender(item.gender || "Unisex");
        setEditConcentration(item.concentration || "");
        setEditImage(item.imageUrl);
        setEditNotesText((item.notes?.all || []).join(", "));
      }

      function saveEdit(item) {
        const parsedNotes = editNotesText
          .split(",")
          .map(s => s.trim())
          .filter(Boolean);
        onUpdateReference({
          ...item,
          name: editName.trim() || item.name,
          brand: editBrand.trim(),
          gender: editGender,
          concentration: editConcentration.trim(),
          imageUrl: editImage.trim(),
          notes: {
            ...item.notes,
            all: parsedNotes
          }
        });
        setEditingId(null);
      }

      return (
        <div className="rounded-xl border border-borderline bg-parchment/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mutedink">
                Reference Fragrances · {targetLabel}
              </h4>
            </div>
            <div className="flex flex-shrink-0 items-center gap-1.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-borderline bg-white text-xs font-medium text-ink">
                {references.length}
              </span>
              <button
                type="button"
                disabled={loading}
                title="Reference Fragrance"
                aria-label="Add reference fragrance"
                onClick={async () => {
                  setLoading(true);
                  setStatusMsg(null);
                  try {
                    if (!navigator.clipboard?.readText) {
                      throw new Error("Clipboard access is not available in this browser.");
                    }
                    const clipboardText = (await navigator.clipboard.readText()).trim();
                    if (!clipboardText) {
                      throw new Error("The clipboard is empty.");
                    }
                    setUrlInput(clipboardText);
                    await handleFetch(null, clipboardText);
                  } catch (err) {
                    setStatusMsg({
                      type: "err",
                      text: err.message || "Could not read the clipboard."
                    });
                  } finally {
                    setLoading(false);
                  }
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <i className="fas fa-plus"></i>
              </button>
            </div>
          </div>

          {statusMsg && (
            <div
              className={`mt-2.5 rounded-lg border px-3 py-2 text-xs ${statusMsg.type === "err"
                ? "border-red-200 bg-red-50 text-red-800"
                : statusMsg.type === "warn"
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
                }`}
            >
              {statusMsg.text}
            </div>
          )}

          {references.length > 0 && (
            <div className="mt-3 space-y-2.5">
              {references.map(item => {
                const isEditing = editingId === item.id;
                const { familyEntries: linkedFamilies, facetEntries: linkedFacetEntries,
                  orphanFacetEntries: orphanLinkedFacetEntries } =
                  getReferenceTaxonomyEntries(item);
                const associatedFacetRefs = getReferenceTargetKeys(item).filter(key => SUB_LOOKUP[key]);
                const availableFacets = FLAT_SUBS.filter(
                  ({ sub }) => !associatedFacetRefs.includes(sub.ref)
                );
                const facetQuery = (facetQueries[item.id] || "").trim().toLowerCase();
                const matchingFacets = availableFacets.filter(({ family, sub }) =>
                  !facetQuery ||
                  family.name.toLowerCase().includes(facetQuery) ||
                  sub.name.toLowerCase().includes(facetQuery) ||
                  `${family.name} · ${sub.name}`.toLowerCase().includes(facetQuery)
                );
                const hasPyramid =
                  (item.notes?.top?.length || 0) > 0 ||
                  (item.notes?.heart?.length || 0) > 0 ||
                  (item.notes?.base?.length || 0) > 0;

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-borderline bg-white p-3 shadow-sm transition-all"
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                              Fragrance Name
                            </label>
                            <input
                              type="text"
                              value={editName}
                              onChange={e => setEditName(e.target.value)}
                              className="mt-0.5 h-8 w-full rounded-md border border-borderline px-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                              House / Brand
                            </label>
                            <input
                              type="text"
                              value={editBrand}
                              onChange={e => setEditBrand(e.target.value)}
                              className="mt-0.5 h-8 w-full rounded-md border border-borderline px-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                              Gender
                            </label>
                            <SelectControl
                              variant="unstyled"
                              value={editGender}
                              onChange={e => setEditGender(e.target.value)}
                              className="mt-0.5 h-8 w-full rounded-md border border-borderline bg-white px-2 text-xs"
                            >
                              <option value="Masculine">Masculine</option>
                              <option value="Feminine">Feminine</option>
                              <option value="Unisex">Unisex</option>
                            </SelectControl>
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                              Concentration
                            </label>
                            <SelectControl
                              variant="unstyled"
                              value={editConcentration}
                              onChange={e => setEditConcentration(e.target.value)}
                              className="mt-0.5 h-8 w-full rounded-md border border-borderline bg-white px-2 text-xs"
                            >
                              <option value="">Select concentration</option>
                              {editConcentration && !CONCENTRATIONS.includes(editConcentration) && (
                                <option value={editConcentration}>{String(editConcentration).toLocaleLowerCase()}</option>
                              )}
                              {CONCENTRATIONS.map(concentration => (
                                <option key={concentration} value={concentration}>{concentration}</option>
                              ))}
                            </SelectControl>
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                            Direct Image URL (from Parfumo / Fragrantica)
                          </label>
                          <input
                            type="url"
                            value={editImage}
                            onChange={e => setEditImage(e.target.value)}
                            className="mt-0.5 h-8 w-full rounded-md border border-borderline px-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                            Notes (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={editNotesText}
                            onChange={e => setEditNotesText(e.target.value)}
                            placeholder="Bergamot, Lavender, Musk, Oakmoss..."
                            className="mt-0.5 h-8 w-full rounded-md border border-borderline px-2 text-xs"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-md border border-borderline px-2.5 py-1 text-xs text-mutedink hover:text-ink"
                          >
                            <i className="fa-solid fa-xmark" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(item)}
                            className="rounded-md bg-ink px-2.5 py-1 text-xs font-medium text-white"
                          >
                            <i className="fa-solid fa-check" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        {/* Bottle Image pulled directly from Parfumo / Fragrantica */}
                        <div className="h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-borderline bg-parchment flex items-center justify-center dark-white-bg">
                          <FragranceImage
                            src={item.imageUrl}
                            name={item.name}
                            source={item.source}
                            imageClassName="h-full w-full object-contain remove-img-bg p-1"
                            onActivate={() => onEditReference ? onEditReference(item.id) : startEditing(item)}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {item.url ? (
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="truncate text-sm font-semibold text-ink underline-offset-2 hover:underline"
                                    title={item.name}
                                  >
                                    {item.name}
                                  </a>
                                ) : (
                                  <h5 className="truncate text-sm font-semibold text-ink">
                                    {item.name}
                                  </h5>
                                )}
                              </div>
                              {item.brand && (
                                <BrandChip
                                  brand={item.brand}
                                  onClick={onOpenBrand ? () => onOpenBrand(item.brand) : undefined}
                                  className="text-xs mr-5"
                                />
                              )}
                              <div className="flex flex-wrap items-center gap-1.5">
                                <GenderChip
                                  gender={item.gender || "Unisex"}
                                  className="mt-0.5 text-[10px] font-medium capitalize tracking-wider"
                                />
                                <ConcentrationChip
                                  concentration={item.concentration}
                                  className="text-[10px] lowercase"
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-1 flex-shrink-0">
                              {item.url && (
                                <ReferenceSourceChip
                                  source={item.source || "Source"}
                                  href={item.url}
                                />
                              )}
                              <button
                                type="button"
                                onClick={() => onEditReference ? onEditReference(item.id) : startEditing(item)}
                                aria-label="Edit reference"
                                title="Edit reference"
                                className="rounded-md px-2 py-1 text-[11px] text-mutedink hover:bg-stone-100 hover:text-ink opacity-50 hover:opacity-100"
                              >
                                <i className="fa-solid fa-pen" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveReference(item.id)}
                                aria-label="Remove reference"
                                title="Remove reference"
                                className="rounded-md px-2 py-1 text-[11px] text-red-600 hover:bg-red-50 opacity-50 hover:opacity-100"
                              >
                                <i className="fa-solid fa-xmark" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {/* Extracted Notes */}
                          {hasPyramid || item.notes?.all?.length > 0 ? (
                            <NoteList
                              notes={item.notes}
                              mode={hasPyramid ? "pyramid" : "all"}
                              className="mt-2 flex flex-wrap gap-1 text-[11px]"
                            />
                          ) : (
                            <p className="mt-1.5 text-[11px] italic text-mutedink">
                              No notes extracted automatically — click Edit to add notes.
                            </p>
                          )}

                          <div className="mt-2">
                            <div className="flex flex-wrap flex-row items-center gap-1">
                              <div className="flex items-center gap-1.5">
                                <span className="pr-1 text-[10px] text-mutedink">Facets</span>
                                {availableFacets.length > 0 && (
                                  <button
                                    type="button"
                                    aria-label={facetAddOpen[item.id] ? `Hide facet selector for ${item.name}` : `Add facet to ${item.name}`}
                                    title={facetAddOpen[item.id] ? "Hide facet selector" : "Add facet"}
                                    aria-expanded={facetAddOpen[item.id] || false}
                                    onClick={() => {
                                      const nextOpen = !facetAddOpen[item.id];
                                      setFacetAddOpen(prev => ({ ...prev, [item.id]: nextOpen }));
                                      if (!nextOpen) {
                                        setFacetPickerOpen(prev => ({ ...prev, [item.id]: false }));
                                      }
                                    }}
                                    className="inline-flex h-6 w-6 items-center justify-center text-[10px] text-mutedink transition-colors hover:text-ink"
                                  >
                                    <i className="fa-solid fa-plus" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                              {(linkedFamilies.length > 0 || linkedFacetEntries.length > 0) && (
                                <ReferenceFacetPills
                                  item={item}
                                  onOpenTarget={onOpenTarget}
                                  onUpdateReference={onUpdateReference}
                                  separateFamilies={false}
                                />
                              )}
                            </div>

                            {facetAddOpen[item.id] && availableFacets.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap items-start gap-1.5">
                                <FamilyFacetSelector
                                  className="relative min-w-0 flex-1"
                                  ariaLabel={`Search facets for ${item.name}`}
                                  inputRole="combobox"
                                  inputExpanded={facetPickerOpen[item.id] || false}
                                  leadingColor={SUB_PALETTE[facetSelections[item.id]]?.base}
                                  query={facetQueries[item.id] || ""}
                                  onInputFocus={() =>
                                    setFacetPickerOpen(prev => ({ ...prev, [item.id]: true }))
                                  }
                                  onQueryChange={value => {
                                    setFacetQueries(prev => ({
                                      ...prev,
                                      [item.id]: value
                                    }));
                                    setFacetSelections(prev => ({
                                      ...prev,
                                      [item.id]: ""
                                    }));
                                    setFacetPickerOpen(prev => ({ ...prev, [item.id]: true }));
                                  }}
                                  placeholder="Search facets…"
                                  inputClassName="h-7 w-full rounded-md border border-borderline bg-white pr-2 text-[10px] text-ink placeholder:text-stone-400"
                                  listClassName="absolute left-0 right-0 z-20 mt-1 max-h-44 overflow-y-auto rounded-lg border border-borderline bg-white p-1 shadow-lg"
                                  items={matchingFacets.slice(0, 20)}
                                  selectedValues={facetSelections[item.id] ? [facetSelections[item.id]] : []}
                                  onItemMouseDown={event => event.preventDefault()}
                                  onSelect={({ family, sub }) => {
                                    setFacetSelections(prev => ({
                                      ...prev,
                                      [item.id]: sub.ref
                                    }));
                                    setFacetQueries(prev => ({
                                      ...prev,
                                      [item.id]: `${family.name} · ${sub.name}`
                                    }));
                                    setFacetPickerOpen(prev => ({ ...prev, [item.id]: false }));
                                  }}
                                  showList={facetPickerOpen[item.id] || false}
                                  size="sm"
                                  emptyMessage="No matching facets"
                                />
                                <button
                                  type="button"
                                  disabled={!facetSelections[item.id]}
                                  onClick={() => {
                                    const facetRef = facetSelections[item.id];
                                    if (!facetRef || !availableFacets.some(({ sub }) => sub.ref === facetRef)) {
                                      return;
                                    }
                                    const currentKeys = getReferenceTargetKeys(item);
                                    const nextFacetRefs = [...new Set([
                                      ...(Array.isArray(item.facetRefs) ? item.facetRefs : []),
                                      ...(SUB_LOOKUP[item.targetKey] ? [item.targetKey] : []),
                                      facetRef
                                    ])];
                                    onUpdateReference({
                                      ...item,
                                      targetKeys: [...new Set([...currentKeys, facetRef])],
                                      facetRefs: nextFacetRefs,
                                      secondaryTargetKeys: nextFacetRefs.filter(ref => ref !== item.targetKey)
                                    });
                                    setFacetSelections(prev => ({ ...prev, [item.id]: "" }));
                                    setFacetQueries(prev => ({ ...prev, [item.id]: "" }));
                                    setFacetPickerOpen(prev => ({ ...prev, [item.id]: false }));
                                    setFacetAddOpen(prev => ({ ...prev, [item.id]: false }));
                                  }}
                                  className="h-7 rounded-md border border-borderline px-2 text-[10px] font-medium text-ink hover:bg-parchment disabled:opacity-40"
                                >
                                  Add facet
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // Reference dialogs, list management, and persisted reference state.

    const STORAGE_KEY = "olfactive_map_reference_fragrances_v1";
    const THEME_STORAGE_KEY = "olfactive_map_theme_v1";

    function ModalShell({
      title,
      subtitle,
      titleId,
      ariaLabel,
      maxWidth = "max-w-3xl",
      onClose,
      closeLabel = "Close dialog",
      headerActions,
      bodyClassName = "space-y-3 overflow-y-auto p-5",
      footer,
      children
    }) {
      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={titleId}
          onClick={onClose}
        >
          <div
            className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-borderline bg-white shadow-xl`}
            onClick={event => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-borderline px-5 py-4">
              <div>
                <h2 id={titleId} className="font-editorial text-lg font-semibold text-ink">{title}</h2>
                {subtitle && <p className="mt-0.5 text-xs text-mutedink">{subtitle}</p>}
              </div>
              <div className="flex flex-shrink-0 items-center gap-1.5">
                {headerActions}
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={closeLabel}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-borderline text-mutedink hover:bg-parchment hover:text-ink"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <div className={bodyClassName}>{children}</div>
            {footer && (
              <div className="flex items-center justify-end gap-2 border-t border-borderline px-5 py-3.5">
                {footer}
              </div>
            )}
          </div>
        </div>
      );
    }

    function useStoredState(key, initialValue) {
      const [state, setState] = useState(() => {
        try {
          const saved = localStorage.getItem(key);
          if (saved === null) {
            return typeof initialValue === "function" ? initialValue() : initialValue;
          }
          const parsed = JSON.parse(saved);
          if (Array.isArray(initialValue) && !Array.isArray(parsed)) {
            return initialValue;
          }
          return parsed;
        } catch {
          return typeof initialValue === "function" ? initialValue() : initialValue;
        }
      });

      useEffect(() => {
        try {
          localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
          console.warn(`Unable to save ${key} to localStorage:`, error);
        }
      }, [key, state]);

      return [state, setState];
    }

    function ReferenceFragranceView({ references, onUpdateReference, onRemoveReference, onOpenTarget, onOpenBrand, brandFilter = "", onBrandFilterChange, onEditReference, initialEditingId, onInitialEditConsumed }) {
      const [query, setQuery] = useState("");
      const [genders, setGenders] = useState([]);
      const [familyId, setFamilyId] = useState("all");
      const [facetRefs, setFacetRefs] = useState([]);
      const [sortBy, setSortBy] = useState("default");
      const [sortDirection, setSortDirection] = useState("asc");
      const [viewMode, setViewMode] = useState("cards");
      const brandFilterInitialized = useRef(false);

      const referenceEntries = useMemo(
        () =>
          references.map(item => {
            if (item.targetKey?.startsWith("family:")) {
              const family = FAMILY_REF_LOOKUP[item.targetKey];
              return { item, family: family || null, sub: null };
            }
            const entry = SUB_LOOKUP[item.targetKey];
            return { item, family: entry?.family || null, sub: entry?.sub || null };
          }),
        [references]
      );

      const availableFacets = useMemo(
        () =>
          FLAT_SUBS.filter(({ family }) =>
            familyId === "all" || family.id === familyId
          ),
        [familyId]
      );

      const brandOptions = useMemo(() => {
        const uniqueBrands = new Map();
        for (const reference of references) {
          const brand = (reference.brand || "").trim();
          const key = brand.toLowerCase();
          if (brand && !uniqueBrands.has(key)) uniqueBrands.set(key, brand);
        }
        return [...uniqueBrands.values()]
          .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
          .map(brand => ({ value: brand, label: brand }));
      }, [references]);

      const selectedBrandValue = brandFilter
        ? brandOptions.find(option =>
          option.label.toLowerCase() === brandFilter.trim().toLowerCase()
        )?.value || "all"
        : "all";

      const getSortValue = item => {
        if (sortBy === "brand") return item.brand || "";
        if (sortBy === "gender") return item.gender || "Unisex";
        if (sortBy === "concentration") return item.concentration || "";
        if (sortBy === "family") {
          const { familyEntries, facetEntries } = getReferenceTaxonomyEntries(item);
          return familyEntries.length + facetEntries.length;
        }
        return item.name || "";
      };

      const compareReferenceRows = (a, b) => {
        const direction = sortDirection === "asc" ? 1 : -1;
        const aValue = getSortValue(a.item);
        const bValue = getSortValue(b.item);
        let primary;
        if (sortBy === "family") {
          primary = aValue - bValue;
        } else if (sortBy === "concentration") {
          const aOrder = getConcentrationSortIndex(aValue);
          const bOrder = getConcentrationSortIndex(bValue);
          primary = aOrder === -1 || bOrder === -1
            ? aOrder === bOrder
              ? aValue.localeCompare(bValue, undefined, { sensitivity: "base" })
              : aOrder === -1 ? 1 : -1
            : aOrder - bOrder;
        } else {
          primary = aValue.localeCompare(bValue, undefined, { sensitivity: "base" });
        }
        if (primary !== 0) return primary * direction;
        return (a.item.name || "").localeCompare(b.item.name || "", undefined, { sensitivity: "base" }) * direction;
      };

      const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const rows = referenceEntries.filter(({ item, family, sub }) => {
          if (brandFilter && (item.brand || "").trim().toLocaleLowerCase() !== brandFilter.trim().toLocaleLowerCase()) return false;
          if (genders.length > 0 && !genders.includes(item.gender || "Unisex")) return false;
          const associatedFamilies = getReferenceFamilies(item);
          const targetKeys = getReferenceTargetKeys(item);
          if (familyId !== "all" && !associatedFamilies.some(associated => associated.id === familyId)) return false;
          if (facetRefs.length > 0 && !facetRefs.some(ref => targetKeys.includes(ref))) return false;

          if (!q) return true;
          const associatedNames = getReferenceTargetKeys(item)
            .map(key => SUB_LOOKUP[key]?.sub.name)
            .filter(Boolean);
          const associatedFamilyNames = getReferenceFamilies(item).map(family => family.name);
          return [
            item.name,
            item.brand,
            item.gender,
            item.concentration,
            family?.name,
            sub?.name,
            ...(item.notes?.all || []),
            ...associatedFamilyNames,
            ...associatedNames
          ].some(value => String(value || "").toLowerCase().includes(q));
        });

        return [...rows].sort((a, b) => {
          if (getReferenceFamilies(a.item).length === 0 &&
            getReferenceFamilies(b.item).length === 0 &&
          !brandFilter &&
            !query &&
            genders.length === 0 &&
            familyId === "all" &&
            facetRefs.length === 0 &&
            sortBy === "default") {
            return (b.item.addedAt || "").localeCompare(a.item.addedAt || "") ||
              a.item.name.localeCompare(b.item.name);
          }
          return compareReferenceRows(a, b);
        });
      }, [referenceEntries, query, brandFilter, genders, familyId, facetRefs, sortBy, sortDirection]);

      const deduplicatedList = useMemo(() => {
        const unique = new Map();
        for (const row of filtered) {
          const brand = (row.item.brand || "").trim();
          const name = (row.item.name || "").trim();
          const key = getReferenceIdentityKey({ brand, name });
          if (!unique.has(key)) {
            unique.set(key, row);
          }
        }
        return [...unique.values()].sort(compareReferenceRows);
      }, [filtered, sortBy, sortDirection]);

      const groupedByFamily = useMemo(() => {
        const groups = new Map();
        for (const row of filtered) {
          const associatedFamilies = getReferenceFamilies(row.item);
          if (associatedFamilies.length === 0) {
            if (!groups.has("Unclassified")) {
              groups.set("Unclassified", { family: null, rows: [] });
            }
            groups.get("Unclassified").rows.push(row);
            continue;
          }
          for (const family of associatedFamilies) {
            if (!groups.has(family.id)) {
              groups.set(family.id, { family, rows: [] });
            }
            groups.get(family.id).rows.push(row);
          }
        }
        return [...groups.values()].sort((a, b) => {
          if (!a.family) return -1;
          if (!b.family) return 1;
          return FAMILY_INDEX[a.family.id] - FAMILY_INDEX[b.family.id];
        });
      }, [filtered]);

      const clearFilters = () => {
        setQuery("");
        setGenders([]);
        setFamilyId("all");
        setFacetRefs([]);
        onBrandFilterChange?.("");
      };

      const hasActiveFilters =
        query || brandFilter || genders.length > 0 || familyId !== "all" || facetRefs.length > 0;

      const handleSelectBrand = brand => {
        setQuery("");
        setGenders([]);
        setFamilyId("all");
        setFacetRefs([]);
        setSortBy("default");
        setSortDirection("asc");
        setViewMode("list");
        onOpenBrand?.(brand);
      };

      useEffect(() => {
        if (brandFilterInitialized.current) return;
        brandFilterInitialized.current = true;
        if (brandFilter) {
          setQuery("");
          setGenders([]);
          setFamilyId("all");
          setFacetRefs([]);
          setSortBy("default");
          setSortDirection("asc");
          setViewMode("list");
        }
      }, [brandFilter]);

      useEffect(() => {
        if (!initialEditingId) return;
        const item = references.find(reference => reference.id === initialEditingId);
        if (item) {
          onEditReference?.(item.id);
          onInitialEditConsumed?.();
        }
      }, [initialEditingId, references, onEditReference, onInitialEditConsumed]);

      const handleSort = key => {
        if (sortBy === key) {
          setSortDirection(current => current === "asc" ? "desc" : "asc");
        } else {
          setSortBy(key);
          setSortDirection("asc");
        }
      };

      const renderSortHeader = (label, key) => {
        const isActive = sortBy === key;
        return (
          <button
            type="button"
            onClick={() => handleSort(key)}
            aria-label={`Sort by ${label}${isActive ? `, currently ${sortDirection === "asc" ? "ascending" : "descending"}` : ""}`}
            aria-pressed={isActive}
            className="inline-flex items-center gap-1 text-left hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {label}
            {isActive && (
              <i
                className={`fa-solid ${sortDirection === "asc" ? "fa-arrow-up" : "fa-arrow-down"}`}
                aria-hidden="true"
              />
            )}
          </button>
        );
      };

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-editorial text-2xl font-semibold tracking-tight text-ink">Reference Fragrances</h1>
              <p className="mt-1 text-sm text-mutedink">
                {filtered.length} of {references.length} references
              </p>
              {brandFilter && (
                <div className="mt-1 flex items-center gap-1.5 text-xs text-mutedink">
                  Brand filter:
                  <BrandChip brand={brandFilter} />
                </div>
              )}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="h-9 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-borderline bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <label className="block xl:col-span-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Search</span>
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Name, brand, note, family, or facet"
                  className="search-input mt-1 h-10 w-full rounded-lg border border-borderline bg-parchment/60 px-3 text-sm text-ink placeholder:text-stone-400 focus:border-ink focus:bg-white focus:outline-none"
                />
              </label>
              <div className="block">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Brand</span>
                <ColorSelect
                  ariaLabel="Filter by brand"
                  value={selectedBrandValue}
                  onChange={value => onBrandFilterChange?.(value === "all" ? "" : value)}
                  allLabel="All brands"
                  options={brandOptions}
                  searchable
                  searchPlaceholder="Search brands…"
                />
              </div>
              <label className="block">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Gender</span>
                <MultiSelectDropdown
                  ariaLabel="Filter by gender"
                  value={genders}
                  onChange={setGenders}
                  allLabel="All genders"
                  displaySelectedValues
                  emptySelectionMeansAll
                  searchable={false}
                  emptyMessage="No matching genders"
                  options={["Masculine", "Feminine", "Unisex"].map(genderOption => ({
                    value: genderOption,
                    label: genderOption
                  }))}
                />
              </label>
              <div className="block">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Family</span>
                <ColorSelect
                  ariaLabel="Filter by family"
                  value={familyId}
                  onChange={nextId => {
                    setFamilyId(nextId);
                    setFacetRefs([]);
                  }}
                  allLabel="All families"
                  options={FAMILIES.map(family => ({
                    value: family.id,
                    label: family.name,
                    color: FAMILY_PALETTE[family.id]?.base || "#aaa"
                  }))}
                  searchable
                  searchPlaceholder="Search families…"
                />
              </div>
              <div className="block">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Facets</span>
                <MultiSelectDropdown
                  ariaLabel="Filter by facets"
                  value={facetRefs}
                  onChange={setFacetRefs}
                  allLabel="All facets"
                  options={availableFacets.map(({ sub, family }) => ({
                    value: sub.ref,
                    label: `${family.name} · ${sub.name}`,
                    color: SUB_PALETTE[sub.ref]?.base || "#aaa"
                  }))}
                />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <ToggleButtonGroup label="Reference view" className="inline-flex rounded-lg border border-borderline bg-parchment/60 p-0.5">
                <ToggleButton
                  variant="segment"
                  onClick={() => setViewMode("cards")}
                  active={viewMode === "cards"}
                >
                  <i className="fa-solid fa-grip" aria-hidden="true" />
                  <span className="ml-1.5">Cards</span>
                </ToggleButton>
                <ToggleButton
                  variant="segment"
                  onClick={() => setViewMode("list")}
                  active={viewMode === "list"}
                >
                  <i className="fa-solid fa-list" aria-hidden="true" />
                  <span className="ml-1.5">List</span>
                </ToggleButton>
              </ToggleButtonGroup>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-borderline bg-white p-10 text-center">
              <h2 className="font-editorial text-xl font-semibold text-ink">No matching reference fragrances</h2>
              <p className="mt-1 text-sm text-mutedink">Adjust or clear the filters to see more references.</p>
            </div>
          ) : (
            viewMode === "list" ? (
              <div className="overflow-hidden rounded-2xl border border-borderline bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderline bg-parchment/60 px-3 py-2.5 sm:px-4">
                  <span className="text-xs font-medium text-mutedink">
                    {deduplicatedList.length} {deduplicatedList.length === 1 ? "fragrance" : "fragrances"}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                      <span>Sort by</span>
                      <SelectControl
                        variant="compact"
                        aria-label="Sort reference fragrances"
                        value={sortBy}
                        className="max-w-[8rem]"
                        onChange={event => {
                          if (event.target.value !== sortBy) handleSort(event.target.value);
                        }}
                      >
                        <option value="default">Default</option>
                        <option value="name">Fragrance</option>
                        <option value="brand">Brand</option>
                        <option value="gender">Gender</option>
                        <option value="concentration">Concentration</option>
                        <option value="family">Family & facet count</option>
                      </SelectControl>
                    </label>
                    <button
                      type="button"
                      onClick={() => setSortDirection(current => current === "asc" ? "desc" : "asc")}
                      aria-label={`Change to ${sortDirection === "asc" ? "descending" : "ascending"} order`}
                      title={`Currently ${sortDirection === "asc" ? "ascending" : "descending"}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-borderline bg-white px-2 text-[10px] font-medium text-ink hover:bg-stone-100"
                    >
                      <i
                        className={`fa-solid ${sortDirection === "asc" ? "fa-arrow-up" : "fa-arrow-down"}`}
                        aria-hidden="true"
                      />
                      {sortDirection === "asc" ? "Ascending" : "Descending"}
                    </button>
                  </div>
                </div>
                <div className="hidden grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.65fr)_minmax(0,1.4fr)_7.5rem] gap-3 border-b border-borderline px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-mutedink sm:grid">
                  {renderSortHeader("Fragrance & brand", "name")}
                  {renderSortHeader("Concentration", "concentration")}
                  {renderSortHeader("Gender", "gender")}
                  {renderSortHeader("Families & facets", "family")}
                  <span className="text-right">Actions</span>
                </div>
                <div className="divide-y divide-borderline">
                  {deduplicatedList.map(({ item }) => (
                    <ReferenceListItem
                      key={`${(item.brand || "").toLocaleLowerCase()}::${(item.name || "").toLocaleLowerCase()}`}
                      item={item}
                      onEdit={() => {
                        setViewMode("cards");
                        onEditReference?.(item.id);
                      }}
                      onEditImage={() => onEditReference?.(item.id)}
                      onRemove={() => onRemoveReference(item.id)}
                      onSelectBrand={handleSelectBrand}
                      onOpenTarget={onOpenTarget}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {groupedByFamily.map(({ family, rows }) => (
                  <section key={family?.id || "unclassified"} className="space-y-3">
                    <div className="flex items-center gap-2 border-b border-borderline pb-2">
                      <span
                        className="h-3 w-3 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: family ? FAMILY_PALETTE[family.id]?.base : "#aaa" }}
                      />
                      <h2 className="font-editorial text-lg font-semibold text-ink">
                        {family?.name || "Unclassified"}
                      </h2>
                      <span className="rounded-full border border-borderline bg-white px-2 py-0.5 text-[10px] text-mutedink">
                        {rows.length} {rows.length === 1 ? "reference" : "references"}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {rows.map(({ item }) => (
                        <ReferenceCard
                          key={item.id}
                          item={item}
                          onEdit={() => onEditReference?.(item.id)}
                          onRemove={() => onRemoveReference(item.id)}
                          onSelectBrand={handleSelectBrand}
                          onOpenTarget={onOpenTarget}
                          onUpdateReference={onUpdateReference}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )
          )}
        </div>
      );
    }
