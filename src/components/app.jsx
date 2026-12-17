    const GENDER_FILTER_OPTIONS = ["Masculine", "Feminine", "Unisex"];
    const { useState, useMemo, useEffect, useRef, useCallback } = React;

    // =========================================================================
    // MAIN APPLICATION ROOT
    // =========================================================================

    function App() {
      const [theme, setTheme] = useStoredState(
        THEME_STORAGE_KEY,
        () => document.documentElement.dataset.theme || "light"
      );
      const [activeView, setActiveView] = useState("wheel");
      const [referenceBrandFilter, setReferenceBrandFilter] = useState("");
      const [referenceEditId, setReferenceEditId] = useState(null);
      const [referenceEditDraft, setReferenceEditDraft] = useState(null);
      const [referenceJsonVisible, setReferenceJsonVisible] = useState(false);
      const [referenceJsonCopied, setReferenceJsonCopied] = useState(false);
      const [referenceExportCopied, setReferenceExportCopied] = useState(false);
      const [selectedRef, setSelectedRef] = useState(null);
      const [hoverRef, setHoverRef] = useState(null);
      const [hoverFamilyId, setHoverFamilyId] = useState(null);
      const [focus, setFocus] = useState({ kind: "all" });
      const [colorMode, setColorMode] = useState("family");
      const [wants, setWants] = useState(new Set());
      const [searchQuery, setSearchQuery] = useState("");
      const [hideEmpty, setHideEmpty] = useState(false);
      const [hideEmptyFacets, setHideEmptyFacets] = useState(false);
      const [genderFilters, setGenderFilters] = useState(GENDER_FILTER_OPTIONS);
      const [jsonEditorOpen, setJsonEditorOpen] = useState(false);
      const [jsonEditorText, setJsonEditorText] = useState("");
      const [jsonEditorError, setJsonEditorError] = useState("");
      const [jsonEditorCopied, setJsonEditorCopied] = useState(false);
      const [references, setReferences] = useStoredState(STORAGE_KEY, []);
      const fileInputRef = useRef(null);
      const jsonDbMenuRef = useRef(null);

      useEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);

      const filteredReferences = useMemo(
        () => filterReferencesByGender(references, genderFilters),
        [references, genderFilters]
      );

      const referencesByTarget = useMemo(
        () => buildReferencesByTarget(filteredReferences),
        [filteredReferences]
      );

      const emptyFamilyCount = useMemo(
        () => FAMILIES.filter(family => !hasFamilyReferences(family, referencesByTarget)).length,
        [referencesByTarget]
      );

      const emptyFacetCount = useMemo(
        () => FLAT_SUBS.filter(({ sub }) => !(referencesByTarget[sub.ref] || []).length).length,
        [referencesByTarget]
      );

      useEffect(() => {
        if (hideEmptyFacets && selectedRef && !(referencesByTarget[selectedRef] || []).length) {
          setSelectedRef(null);
        }
      }, [hideEmptyFacets, selectedRef, referencesByTarget]);

      const handleAddReference = useCallback(newItem => {
        setReferences(prev => [newItem, ...prev]);
        setReferenceEditId(newItem.id);
      }, []);

      const handleRemoveReference = useCallback(id => {
        setReferences(prev => prev.filter(item => item.id !== id));
      }, []);

      const handleDeleteAllReferences = useCallback(() => {
        if (references.length === 0) return;
        if (!window.confirm(`Delete all ${references.length} JSON DB entries? This cannot be undone.`)) return;

        setReferences([]);
        setReferenceEditId(null);
        setReferenceEditDraft(null);
        setJsonEditorOpen(false);
      }, [references]);

      const handleUpdateReference = useCallback(updated => {
        setReferences(prev => prev.map(item => (item.id === updated.id ? updated : item)));
      }, []);

      const handleEditReference = useCallback(id => {
        setReferenceEditId(id);
      }, []);

      useEffect(() => {
        if (!referenceEditId) {
          setReferenceEditDraft(null);
          setReferenceJsonVisible(false);
          setReferenceJsonCopied(false);
          return;
        }
        const item = references.find(reference => reference.id === referenceEditId);
        if (!item) {
          setReferenceEditId(null);
          return;
        }
        setReferenceEditDraft({
          name: item.name || "",
          brand: item.brand || "",
          gender: item.gender || "Unisex",
          url: item.url || "",
          imageUrl: item.imageUrl || "",
          notesText: (item.notes?.all || []).join(", "),
          topNotesText: (item.notes?.top || []).join(", "),
          heartNotesText: (item.notes?.heart || []).join(", "),
          baseNotesText: (item.notes?.base || []).join(", "),
          notesMode: ["top", "heart", "base"].some(tier => (item.notes?.[tier] || []).length > 0) ? "pyramid" : "all",
          familyIds: getReferenceFamilies(item).map(family => family.id),
          facetRefs: getReferenceTargetKeys(item).filter(key => SUB_LOOKUP[key]),
          familyQuery: "",
          facetQuery: ""
        });
      }, [referenceEditId, references]);

      useEffect(() => {
        if (!referenceEditId) return;
        const handleKeyDown = event => {
          if (event.key === "Escape") {
            setReferenceEditId(null);
            setReferenceEditDraft(null);
          }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
      }, [referenceEditId]);

      const saveReferenceEdit = useCallback(() => {
        if (!referenceEditId || !referenceEditDraft) return;
        const item = references.find(reference => reference.id === referenceEditId);
        if (!item) return;
        const topNotes = parseReferenceNotes(referenceEditDraft.topNotesText);
        const heartNotes = parseReferenceNotes(referenceEditDraft.heartNotesText);
        const baseNotes = parseReferenceNotes(referenceEditDraft.baseNotesText);
        const notes = [...new Set([
          ...parseReferenceNotes(referenceEditDraft.notesText),
          ...topNotes,
          ...heartNotes,
          ...baseNotes
        ])];
        const familyIds = [...new Set(referenceEditDraft.familyIds || [])];
        const facetRefs = [...new Set((referenceEditDraft.facetRefs || []).filter(ref => SUB_LOOKUP[ref]))];
        const targetKeys = [...new Set([
          ...familyIds.map(id => `family:${id}`),
          ...facetRefs
        ])];
        const targetKey = facetRefs[0] || (familyIds[0] ? `family:${familyIds[0]}` : "");
        handleUpdateReference({
          ...item,
          name: referenceEditDraft.name.trim() || item.name,
          brand: referenceEditDraft.brand.trim(),
          gender: referenceEditDraft.gender,
          url: referenceEditDraft.url.trim(),
          imageUrl: referenceEditDraft.imageUrl.trim(),
          targetKey,
          targetKeys,
          familyIds,
          facetRefs,
          secondaryTargetKeys: facetRefs.filter(ref => ref !== targetKey),
          notes: {
            ...item.notes,
            top: topNotes,
            heart: heartNotes,
            base: baseNotes,
            all: notes
          }
        });
        setReferenceEditId(null);
        setReferenceEditDraft(null);
      }, [referenceEditId, referenceEditDraft, references, handleUpdateReference]);

      const referenceJsonPreview = useMemo(() => {
        if (!referenceEditId || !referenceEditDraft) return "";
        const item = references.find(reference => reference.id === referenceEditId);
        if (!item) return "";
        const familyIds = [...new Set(referenceEditDraft.familyIds || [])];
        const facetRefs = [...new Set((referenceEditDraft.facetRefs || []).filter(ref => SUB_LOOKUP[ref]))];
        const topNotes = parseReferenceNotes(referenceEditDraft.topNotesText);
        const heartNotes = parseReferenceNotes(referenceEditDraft.heartNotesText);
        const baseNotes = parseReferenceNotes(referenceEditDraft.baseNotesText);
        const notes = [...new Set([
          ...parseReferenceNotes(referenceEditDraft.notesText),
          ...topNotes,
          ...heartNotes,
          ...baseNotes
        ])];
        const targetKeys = [...new Set([
          ...familyIds.map(id => `family:${id}`),
          ...facetRefs
        ])];
        const previewItem = {
          ...item,
          name: referenceEditDraft.name.trim() || item.name,
          brand: referenceEditDraft.brand.trim(),
          gender: referenceEditDraft.gender,
          url: referenceEditDraft.url.trim(),
          imageUrl: referenceEditDraft.imageUrl.trim(),
          familyIds,
          facetRefs,
          targetKeys,
          targetKey: facetRefs[0] || (familyIds[0] ? `family:${familyIds[0]}` : ""),
          notes: {
            ...item.notes,
            top: topNotes,
            heart: heartNotes,
            base: baseNotes,
            all: notes
          }
        };
        return JSON.stringify(formatReferenceForJsonDb(previewItem), null, 2);
      }, [referenceEditId, referenceEditDraft, references]);

      const handleCopyReferenceJson = useCallback(async () => {
        if (!referenceJsonPreview) return;
        try {
          await navigator.clipboard?.writeText(referenceJsonPreview);
          setReferenceJsonCopied(true);
          setTimeout(() => setReferenceJsonCopied(false), 1800);
        } catch {
          console.warn("Clipboard write unavailable in this browser.");
        }
      }, [referenceJsonPreview]);

      // Export Reference Fragrances as JSON
      const handleExportJson = useCallback(async action => {
        const payload = {
          exportedAt: new Date().toISOString(),
          taxonomyVersion: TAXONOMY_META.version,
          totalReferenceFragrances: references.length,
          references: references.map(r => {
            const isFamily = r.targetKey.startsWith("family:");
            if (isFamily) {
              const famId = r.targetKey.replace("family:", "");
              const fam = FAMILY_LOOKUP[famId];
              return {
                level: "family",
                familyId: famId,
                familyName: fam ? fam.name : famId,
                facetRef: null,
                facetName: null,
                secondaryTargetKeys: r.secondaryTargetKeys || [],
                targetKeys: getReferenceTargetKeys(r),
                familyIds: getReferenceFamilies(r).map(family => family.id),
                facetRefs: getReferenceTargetKeys(r).filter(key => SUB_LOOKUP[key]),
                name: r.name,
                brand: r.brand,
                gender: r.gender || "Unisex",
                source: r.source,
                url: r.url,
                imageUrl: r.imageUrl,
                notes: r.notes,
                addedAt: r.addedAt
              };
            } else {
              const entry = SUB_LOOKUP[r.targetKey];
              return {
                level: "facet",
                familyId: entry ? entry.family.id : null,
                familyName: entry ? entry.family.name : null,
                facetRef: r.targetKey,
                facetName: entry ? entry.sub.name : r.targetKey,
                secondaryTargetKeys: r.secondaryTargetKeys || [],
                targetKeys: getReferenceTargetKeys(r),
                familyIds: getReferenceFamilies(r).map(family => family.id),
                facetRefs: getReferenceTargetKeys(r).filter(key => SUB_LOOKUP[key]),
                name: r.name,
                brand: r.brand,
                gender: r.gender || "Unisex",
                source: r.source,
                url: r.url,
                imageUrl: r.imageUrl,
                notes: r.notes,
                addedAt: r.addedAt
              };
            }
          })
        };

        const json = JSON.stringify(payload, null, 2);
        if (action === "copy") {
          try {
            await navigator.clipboard.writeText(json);
            setReferenceExportCopied(true);
            setTimeout(() => setReferenceExportCopied(false), 1800);
          } catch {
            console.warn("Clipboard write unavailable in this browser.");
          }
          return;
        }

        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `olfactive-map-references-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, [references]);

      // Import Reference Fragrances from JSON
      const importJsonText = useCallback(
        text => {
          try {
            const parsed = JSON.parse(text);
            const { normalized, skippedCount } = normalizeReferenceImport(parsed, []);

            if (normalized.length === 0) {
              window.alert("No valid fragrance entries found in the JSON.");
              return;
            }
            if (skippedCount > 0 && normalized.length < 2) {
              window.alert(
                `${skippedCount} entr${skippedCount === 1 ? "y was" : "ies were"} skipped. Include a fragrance name.`
              );
            }

            if (normalized.length > 1) {
              setActiveView("references");
              setReferenceEditId(null);
            }

            setReferences(prev => {
              const existingKeys = new Set(prev.map(p => `${p.targetKey || ""}::${p.url || ""}::${p.name || ""}`));
              const fresh = normalized.filter(n => !existingKeys.has(`${n.targetKey || ""}::${n.url || ""}::${n.name || ""}`));
              if (fresh[0] && normalized.length === 1) setReferenceEditId(fresh[0].id);
              return fresh.length > 0 ? [...fresh, ...prev] : prev;
            });
          } catch (err) {
            console.error("Failed to import JSON:", err);
            window.alert("Could not import this JSON. Check its format and try again.");
          }
        },
        []
      );

      const handleImportJson = useCallback(
        e => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => importJsonText(ev.target.result);
          reader.readAsText(file);
          e.target.value = "";
        },
        [importJsonText]
      );

      const handleOpenJsonEditor = useCallback(() => {
        const formatted = JSON.stringify(
          {
            taxonomyVersion: TAXONOMY_META.version,
            totalReferenceFragrances: references.length,
            references: references.map(formatReferenceForJsonDb)
          },
          null,
          2
        );
        setJsonEditorText(formatted);
        setJsonEditorError("");
        setJsonEditorCopied(false);
        setJsonEditorOpen(true);
      }, [references]);

      const handleFormatJsonEditor = useCallback(() => {
        try {
          const parsed = JSON.parse(jsonEditorText);
          setJsonEditorText(JSON.stringify(parsed, null, 2));
          setJsonEditorError("");
        } catch (err) {
          setJsonEditorError(err.message || "Invalid JSON syntax.");
        }
      }, [jsonEditorText]);

      const handleCopyJsonEditor = useCallback(async () => {
        try {
          await navigator.clipboard?.writeText(jsonEditorText);
          setJsonEditorCopied(true);
          setTimeout(() => setJsonEditorCopied(false), 1800);
        } catch {
          setJsonEditorError("Clipboard write unavailable in this browser.");
        }
      }, [jsonEditorText]);

      const clearHiddenSelection = useCallback(targetMap => {
        if (focus.kind === "family") {
          const focusedFamily = FAMILY_LOOKUP[focus.id];
          if (!focusedFamily || !hasFamilyReferences(focusedFamily, targetMap)) {
            setFocus({ kind: "all" });
          }
        }
        if (selectedRef) {
          const entry = SUB_LOOKUP[selectedRef];
          if (!entry || !hasFamilyReferences(entry.family, targetMap)) {
            setSelectedRef(null);
          }
        }
      }, [focus, selectedRef]);

      const handleSaveJsonEditor = useCallback(() => {
        try {
          const parsed = JSON.parse(jsonEditorText);
          const rawList = Array.isArray(parsed)
            ? parsed
            : parsed && typeof parsed === "object" && Array.isArray(parsed.references)
              ? parsed.references
              : null;
          if (!rawList) {
            setJsonEditorError('JSON must be an array of references or an object with a "references" array.');
            return;
          }

          const prevById = new Map(references.map(item => [item.id, item]));
          const reconciledList = rawList.map(rawItem => {
            if (!rawItem || typeof rawItem !== "object") return rawItem;
            const prevItem = rawItem.id ? prevById.get(rawItem.id) : null;
            if (!prevItem || !Array.isArray(rawItem.familyIds) || !Array.isArray(rawItem.facetRefs)) {
              return rawItem;
            }
            const prevFamilies = new Set(getReferenceFamilies(prevItem).map(f => f.id));
            const nextFamilies = new Set(rawItem.familyIds);
            const removedFamilies = new Set([...prevFamilies].filter(id => !nextFamilies.has(id)));
            if (removedFamilies.size === 0) return rawItem;
            return {
              ...rawItem,
              facetRefs: rawItem.facetRefs.filter(ref => !removedFamilies.has(SUB_LOOKUP[ref]?.family.id))
            };
          });

          const { normalized, skippedCount } = normalizeReferenceImport(
            { references: reconciledList },
            []
          );
          if (skippedCount > 0) {
            setJsonEditorError(`${skippedCount} entr${skippedCount === 1 ? "y is" : "ies are"} missing a fragrance "name" or not an object.`);
            return;
          }

          setReferences(normalized);
          if (hideEmpty) {
            const nextMap = buildReferencesByTarget(filterReferencesByGender(normalized, genderFilters));
            clearHiddenSelection(nextMap);
          }
          setJsonEditorError("");
          setJsonEditorOpen(false);
        } catch (err) {
          setJsonEditorError(err.message || "Could not parse JSON.");
        }
      }, [jsonEditorText, references, hideEmpty, genderFilters, clearHiddenSelection]);

      const handleImport = useCallback(async () => {
        jsonDbMenuRef.current.open = false;

        try {
          if (navigator.clipboard?.readText) {
            const text = (await navigator.clipboard.readText()).trim();
            if (text) {
              try {
                JSON.parse(text);
                importJsonText(text);
                return;
              } catch {
                if (/^https?:\/\//i.test(text)) {
                  try {
                    const response = await fetch(text);
                    if (!response.ok) {
                      throw new Error(`The link returned HTTP ${response.status}.`);
                    }
                    importJsonText(await response.text());
                    return;
                  } catch (err) {
                    console.error("Failed to import JSON from clipboard URL:", err);
                  }
                }
              }
            }
          }
        } catch (err) {
          console.error("Failed to read JSON or URL from clipboard:", err);
        }

        fileInputRef.current?.click();
      }, [importJsonText]);

      // Parsed Descriptor Filters
      const parsedWants = useMemo(() => {
        const parsed = { axes: [], qualia: [], taste: [], effects: [], states: [], scenes: [] };
        for (const key of wants) {
          const descriptor = parseDescriptorFilterKey(key);
          if (!descriptor) continue;

          if (descriptor.type === "axis") parsed.axes.push(descriptor);
          else if (descriptor.type === "qualia") parsed.qualia.push(descriptor.id);
          else if (descriptor.type === "taste") parsed.taste.push(descriptor.id);
          else if (descriptor.type === "effect") parsed.effects.push(descriptor.id);
          else if (descriptor.type === "state") parsed.states.push(descriptor.id);
          else if (descriptor.type === "scene") parsed.scenes.push(descriptor.id);
        }
        return parsed;
      }, [wants]);

      const descriptorHits = useMemo(() => {
        if (!wants.size) return [];
        const hasAll = (arr, req) => req.every(r => arr.includes(r));
        const list = [];
        for (const { family, sub } of FLAT_SUBS) {
          const descriptorDimensions = [
            ["qualia", sub.qualia],
            ["taste", sub.taste],
            ["effects", sub.effects],
            ["states", sub.state],
            ["scenes", sub.scenes]
          ];
          if (descriptorDimensions.some(([type, values]) => !hasAll(values, parsedWants[type]))) {
            continue;
          }
          let dist = 0;
          for (const axis of parsedWants.axes) {
            dist += Math.abs(sub.scores[AXIS_INDEX[axis.id]] - axis.score);
          }
          list.push({
            family,
            sub,
            distance: parsedWants.axes.length ? dist / parsedWants.axes.length : 0
          });
        }
        list.sort((a, b) => a.distance - b.distance || a.sub.name.localeCompare(b.sub.name));
        return list;
      }, [wants.size, parsedWants]);

      const shownHitCount = parsedWants.axes.length ? Math.min(descriptorHits.length, 18) : descriptorHits.length;

      const descriptorHighlight = useMemo(
        () => (wants.size ? new Set(descriptorHits.slice(0, shownHitCount).map(h => h.sub.ref)) : null),
        [wants.size, descriptorHits, shownHitCount]
      );

      // Search across Facets, Families, Materials, Object Smells, and Saved Reference Fragrances
      const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (q.length < 2) return [];
        const out = [];

        // Check saved reference fragrances first
        for (const refItem of filteredReferences) {
          const matchesReference =
            (refItem.name || "").toLowerCase().includes(q) ||
            (refItem.brand || "").toLowerCase().includes(q) ||
            (refItem.gender || "Unisex").toLowerCase().includes(q) ||
            (refItem.notes?.all || []).some(n => n.toLowerCase().includes(q));
          const targetKeys = getReferenceTargetKeys(refItem);
          const matchingTargetKey = targetKeys.find(targetKey => {
            if (targetKey.startsWith("family:")) {
              const family = FAMILY_REF_LOOKUP[targetKey];
              return family?.name.toLowerCase().includes(q);
            }
            const entry = SUB_LOOKUP[targetKey];
            return entry &&
              (entry.sub.name.toLowerCase().includes(q) ||
                entry.family.name.toLowerCase().includes(q));
          });
          const matchesAssociation = Boolean(matchingTargetKey);
          if (!matchesReference && !matchesAssociation) continue;

          const selectedTargetKey =
            matchingTargetKey ||
            (refItem.targetKey && targetKeys.includes(refItem.targetKey)
              ? refItem.targetKey
              : targetKeys[0]);
          if (!selectedTargetKey) continue;

          if (selectedTargetKey.startsWith("family:")) {
            const family = FAMILY_REF_LOOKUP[selectedTargetKey];
            if (!family) continue;
            out.push({
              kind: "ref-family",
              family,
              sub: null,
              label: `${refItem.name}${refItem.brand ? ` (${refItem.brand})` : ""}`,
              badge: `${family.name} · Reference`
            });
          } else if (SUB_LOOKUP[selectedTargetKey]) {
            const { family, sub } = SUB_LOOKUP[selectedTargetKey];
            out.push({
              kind: "ref-sub",
              family,
              sub,
              label: `${refItem.name}${refItem.brand ? ` (${refItem.brand})` : ""}`,
              badge: `${sub.name} · Reference`
            });
          }
        }

        for (const { family, sub } of FLAT_SUBS) {
          if (
            sub.name.toLowerCase().includes(q) ||
            family.name.toLowerCase().includes(q) ||
            sub.note.toLowerCase().includes(q)
          ) {
            out.push({ kind: "sub", family, sub, material: null });
            continue;
          }
          const mat = sub.materials.find(m => m.toLowerCase().includes(q));
          if (mat) {
            out.push({ kind: "sub", family, sub, material: mat });
            continue;
          }
          const obj = sub.objectSmells.find(o => o.toLowerCase().includes(q));
          if (obj) {
            out.push({ kind: "sub", family, sub, material: obj, isObjectSmell: true });
          }
        }
        const seenReferenceLabels = new Set();
        const deduplicated = out.filter(result => {
          if (result.kind !== "ref-family" && result.kind !== "ref-sub") return true;
          const key = result.label.toLowerCase();
          if (seenReferenceLabels.has(key)) return false;
          seenReferenceLabels.add(key);
          return true;
        });
        return deduplicated.slice(0, 26);
      }, [searchQuery, filteredReferences]);

      const bridgeRefs = useMemo(
        () =>
          selectedRef
            ? BRIDGES.filter(b => b.a === selectedRef || b.b === selectedRef).map(b =>
              b.a === selectedRef ? b.b : b.a
            )
            : [],
        [selectedRef]
      );

      const selectedSubEntry = selectedRef ? SUB_LOOKUP[selectedRef] : null;
      const focusedFamilyObj = focus.kind === "family" ? FAMILY_LOOKUP[focus.id] : null;
      const activeHoverSub = hoverRef ? WHEEL_SUB_MAP[hoverRef] : selectedRef ? WHEEL_SUB_MAP[selectedRef] : null;
      const activeHoverFamily = hoverFamilyId ? FAMILY_LOOKUP[hoverFamilyId] : null;
      const activeAxisObj = AXES.find(a => a.id === colorMode) || null;

      const handleSelectSub = useCallback(ref => {
        if (hideEmptyFacets && !(referencesByTarget[ref] || []).length) {
          setHideEmptyFacets(false);
        }
        setSelectedRef(ref);
        setFocus({ kind: "family", id: WHEEL_SUB_MAP[ref].family.id });
      }, [hideEmptyFacets, referencesByTarget]);

      const handleSelectFamily = useCallback(famId => {
        setFocus(prev => (prev.kind === "family" && prev.id === famId ? { kind: "all" } : { kind: "family", id: famId }));
        setSelectedRef(null);
      }, []);

      const handleResetWheel = useCallback(() => {
        setFocus({ kind: "all" });
        setSelectedRef(null);
        setHoverRef(null);
        setHoverFamilyId(null);
      }, []);

      useEffect(() => {
        if (activeView !== "wheel" || focus.kind !== "family" || referenceEditId || jsonEditorOpen) return;
        const handleKeyDown = event => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          handleResetWheel();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
      }, [activeView, focus.kind, referenceEditId, jsonEditorOpen, handleResetWheel]);

      const handleToggleHideEmpty = useCallback(() => {
        const next = !hideEmpty;
        setHideEmpty(next);
        if (next) {
          clearHiddenSelection(referencesByTarget);
        }
      }, [hideEmpty, referencesByTarget, clearHiddenSelection]);

      const handleToggleHideEmptyFacets = useCallback(() => {
        setHideEmptyFacets(value => !value);
      }, []);

      const handleChangeGenderFilter = useCallback(nextGenders => {
        setGenderFilters(nextGenders);
        if (hideEmpty) {
          const nextMap = buildReferencesByTarget(filterReferencesByGender(references, nextGenders));
          clearHiddenSelection(nextMap);
        }
      }, [hideEmpty, references, clearHiddenSelection]);

      const handleOpenReferenceTarget = useCallback(targetKey => {
        const isFamily = targetKey.startsWith("family:");
        const targetFamilyId = isFamily
          ? targetKey.slice("family:".length)
          : SUB_LOOKUP[targetKey]?.family.id;
        const targetFamily = targetFamilyId
          ? FAMILY_LOOKUP[targetFamilyId]
          : null;

        if (!targetFamily) return;

        if (hideEmpty && !hasFamilyReferences(targetFamily, referencesByTarget)) {
          if (genderFilters.length !== GENDER_FILTER_OPTIONS.length && hasFamilyReferences(targetFamily, buildReferencesByTarget(references))) {
            setGenderFilters(GENDER_FILTER_OPTIONS);
          } else {
            setHideEmpty(false);
          }
        }

        if (hideEmptyFacets && SUB_LOOKUP[targetKey] && !(referencesByTarget[targetKey] || []).length) {
          const allGenderReferences = buildReferencesByTarget(references);
          if ((allGenderReferences[targetKey] || []).length > 0) {
            setGenderFilters(GENDER_FILTER_OPTIONS);
          } else {
            setHideEmptyFacets(false);
          }
        }

        setActiveView("wheel");
        if (isFamily) {
          setFocus({ kind: "family", id: targetFamily.id });
          setSelectedRef(null);
        } else {
          setSelectedRef(targetKey);
          setFocus({ kind: "family", id: targetFamily.id });
        }
        window.scrollTo?.({ top: 0, behavior: "smooth" });
      }, [hideEmpty, hideEmptyFacets, genderFilters, references, referencesByTarget]);

      const handleOpenBrand = useCallback(brand => {
        setReferenceBrandFilter(brand.trim());
        setActiveView("references");
        window.scrollTo?.({ top: 0, behavior: "smooth" });
      }, []);

      const handleToggleWant = useCallback(key => {
        setWants(prev => {
          const next = new Set(prev);
          if (!next.delete(key)) next.add(key);
          return next;
        });
      }, []);

      return (
        <div className="min-h-screen flex flex-col">
          {/* Top Navigation Bar (Purefumez branding and auth completely removed) */}
          <header className="sticky top-0 z-40 border-b border-borderline bg-parchment/95 backdrop-blur">
            <div className="responsive-header mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-borderline bg-white shadow-sm">
                  <span className="h-3 w-3 rounded-full bg-ink" />
                </div>
                <div>
                  <span className="font-editorial text-lg font-semibold tracking-tight text-ink">
                    <a href="/">Olfactive Map</a>
                  </span>
                </div>
                <ToggleButtonGroup label="Application view" className="inline-flex items-center rounded-lg bg-parchment p-1">
                  <ToggleButton
                    variant="custom"
                    onClick={() => setActiveView("wheel")}
                    active={activeView === "wheel"}
                    className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                    activeClassName="bg-white text-ink shadow-sm"
                    inactiveClassName="text-mutedink hover:text-ink"
                  >
                    Wheel
                  </ToggleButton>
                  <ToggleButton
                    variant="custom"
                    onClick={() => setActiveView("references")}
                    active={activeView === "references"}
                    className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                    activeClassName="bg-white text-ink shadow-sm"
                    inactiveClassName="text-mutedink hover:text-ink"
                  >
                    {references.length === 1 ? "Reference" : "References"} <strong className="font-semibold text-ink">{references.length}</strong>
                  </ToggleButton>
                </ToggleButtonGroup>
              </div>

              <div className="responsive-header-actions flex flex-wrap items-center justify-end gap-2">
                <ToggleButton
                  onClick={() => setTheme(current => current === "dark" ? "light" : "dark")}
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  active={theme === "dark"}
                  variant="custom"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100"
                >
                  {theme === "dark" ? (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="4" />
                      <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                    </svg>
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.6 8.6 0 1 0 20.2 15.4Z" />
                    </svg>
                  )}
                  {theme === "dark" ? "Light" : "Dark"}
                </ToggleButton>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJson}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={handleImport}
                  aria-label="Import JSON"
                  title="Import JSON"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-borderline bg-white text-xs font-medium text-ink transition-colors hover:bg-stone-100"
                >
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                </button>
                <details
                  ref={jsonDbMenuRef}
                  className="relative"
                >
                  <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100 [&::-webkit-details-marker]:hidden">
                    JSON DB {/* <strong className="font-semibold text-ink">{references.length}</strong> */}
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
                    </svg>
                  </summary>
                  <div className="absolute right-0 z-50 mt-1.5 w-44 rounded-lg border border-borderline bg-white p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => {
                        jsonDbMenuRef.current.open = false;
                        handleExportJson("download");
                      }}
                      className="block w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-solid fa-file-export pr-1" aria-hidden="true"></i> Download JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportJson("copy")}
                      className="block w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-regular fa-copy pr-1" aria-hidden="true"></i> {referenceExportCopied ? "Copied" : "Copy JSON"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        jsonDbMenuRef.current.open = false;
                        handleOpenJsonEditor();
                      }}
                      aria-label="Edit database"
                      title="Edit database"
                      className="block h-8 w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-solid fa-pen pr-1" aria-hidden="true"></i> Edit
                    </button>
                  </div>
                </details>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-5 px-4 pb-16 pt-6 sm:px-6">
            {activeView === "references" ? (
              <ReferenceFragranceView
                references={references}
                brandFilter={referenceBrandFilter}
                onBrandFilterChange={setReferenceBrandFilter}
                onOpenBrand={handleOpenBrand}
                onUpdateReference={handleUpdateReference}
                onRemoveReference={handleRemoveReference}
                onOpenTarget={handleOpenReferenceTarget}
                onEditReference={handleEditReference}
                initialEditingId={null}
                onInitialEditConsumed={() => { }}
              />
            ) : (
              <WheelView
                colorMode={colorMode}
                setColorMode={setColorMode}
                activeAxisObj={activeAxisObj}
                genderOptions={GENDER_FILTER_OPTIONS}
                genderFilters={genderFilters}
                onChangeGenderFilter={handleChangeGenderFilter}
                hideEmpty={hideEmpty}
                onToggleHideEmpty={handleToggleHideEmpty}
                emptyFamilyCount={emptyFamilyCount}
                hideEmptyFacets={hideEmptyFacets}
                onToggleHideEmptyFacets={handleToggleHideEmptyFacets}
                emptyFacetCount={emptyFacetCount}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                searchResults={searchResults}
                onSelectSub={handleSelectSub}
                onSelectFamily={handleSelectFamily}
                focus={focus}
                onResetWheel={handleResetWheel}
                theme={theme}
                selectedRef={selectedRef}
                hoverRef={hoverRef}
                onHoverSub={setHoverRef}
                hoverFamilyId={hoverFamilyId}
                onHoverFamily={setHoverFamilyId}
                descriptorHighlight={descriptorHighlight}
                bridgeRefs={bridgeRefs}
                referencesByTarget={referencesByTarget}
                activeHoverSub={activeHoverSub}
                activeHoverFamily={activeHoverFamily}
                selectedSubEntry={selectedSubEntry}
                focusedFamilyObj={focusedFamilyObj}
                wants={wants}
                onAddReference={handleAddReference}
                onRemoveReference={handleRemoveReference}
                onUpdateReference={handleUpdateReference}
                onEditReference={handleEditReference}
                onToggleWant={handleToggleWant}
                onSelectFamilyFromInspector={id => setFocus({ kind: "family", id })}
                onOpenReferenceTarget={handleOpenReferenceTarget}
                onOpenBrand={handleOpenBrand}
                onClearSelectedRef={() => setSelectedRef(null)}
                onClearFamilyFocus={() => setFocus({ kind: "all" })}
                descriptorHits={descriptorHits}
                shownHitCount={shownHitCount}
                onClearWants={() => setWants(new Set())}
              />
            )}
          </main>

          {referenceEditId && referenceEditDraft && (
            <ModalShell
              title="Edit"
              subtitle={references.find(reference => reference.id === referenceEditId)?.name || "Reference"}
              ariaLabel="Edit reference fragrance"
              onClose={() => {
                setReferenceEditId(null);
                setReferenceEditDraft(null);
              }}
              closeLabel="Close edit dialog"
              headerActions={
                <ToggleButton
                  onClick={() => setReferenceJsonVisible(prev => !prev)}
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
                          onClick={handleCopyReferenceJson}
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
                        value={referenceEditDraft.name}
                        onChange={event => setReferenceEditDraft(prev => ({ ...prev, name: event.target.value }))}
                        className="mt-1 h-8 w-full rounded-md border border-borderline bg-white px-2 text-xs font-normal normal-case tracking-normal text-ink"
                      />
                    </label>
                    <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                      Brand
                      <input
                        type="text"
                        value={referenceEditDraft.brand}
                        onChange={event => setReferenceEditDraft(prev => ({ ...prev, brand: event.target.value }))}
                        className="mt-1 h-8 w-full rounded-md border border-borderline bg-white px-2 text-xs font-normal normal-case tracking-normal text-ink"
                      />
                    </label>
                  </div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                    Reference URL
                    <input
                      type="url"
                      value={referenceEditDraft.url}
                      onChange={event => setReferenceEditDraft(prev => ({ ...prev, url: event.target.value }))}
                      className="mt-1 h-8 w-full rounded-md border border-borderline bg-white px-2 text-xs font-normal normal-case tracking-normal text-ink"
                    />
                  </label>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                    Image URL
                    <input
                      type="url"
                      value={referenceEditDraft.imageUrl}
                      onChange={event => setReferenceEditDraft(prev => ({ ...prev, imageUrl: event.target.value }))}
                      className="mt-1 h-8 w-full rounded-md border border-borderline bg-white px-2 text-xs font-normal normal-case tracking-normal text-ink"
                    />
                  </label>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-mutedink">
                    Gender
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs">
                        <GenderIcon gender={referenceEditDraft.gender} />
                      </span>
                      <SelectControl
                        variant="unstyled"
                        value={referenceEditDraft.gender}
                        onChange={event => setReferenceEditDraft(prev => ({ ...prev, gender: event.target.value }))}
                        className="h-8 w-full rounded-md border border-borderline bg-white pl-7 pr-2 text-xs font-normal normal-case tracking-normal text-ink"
                      >
                        <option value="Masculine">Masculine</option>
                        <option value="Feminine">Feminine</option>
                        <option value="Unisex">Unisex</option>
                      </SelectControl>
                    </div>
                  </label>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink">Notes</span>
                      <ToggleButtonGroup label="Note entry format" className="inline-flex rounded-lg border border-borderline bg-parchment/60 p-0.5">
                        <ToggleButton
                          variant="segment"
                          onClick={() => setReferenceEditDraft(prev => ({ ...prev, notesMode: "pyramid" }))}
                          active={referenceEditDraft.notesMode === "pyramid"}
                        >
                          Pyramid
                        </ToggleButton>
                        <ToggleButton
                          variant="segment"
                          onClick={() => setReferenceEditDraft(prev => ({ ...prev, notesMode: "all" }))}
                          active={referenceEditDraft.notesMode === "all"}
                        >
                          All notes
                        </ToggleButton>
                      </ToggleButtonGroup>
                    </div>
                    {referenceEditDraft.notesMode === "pyramid" ? (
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
                              value={referenceEditDraft[field]}
                              onChange={event => setReferenceEditDraft(prev => ({ ...prev, [field]: event.target.value }))}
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
                          value={referenceEditDraft.notesText}
                          onChange={event => setReferenceEditDraft(prev => ({ ...prev, notesText: event.target.value }))}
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
                        query={referenceEditDraft.familyQuery}
                        onQueryChange={value => setReferenceEditDraft(prev => ({ ...prev, familyQuery: value }))}
                        placeholder="Search families…"
                        inputClassName="mt-1 h-8 w-full rounded-md border border-borderline bg-white text-xs text-ink placeholder:text-stone-400"
                        listClassName="mt-1.5 max-h-32 overflow-y-auto rounded-md border border-borderline bg-white p-1"
                        items={FAMILIES
                          .filter(family => family.name.toLowerCase().includes((referenceEditDraft.familyQuery || "").trim().toLowerCase()))
                          .sort((a, b) => {
                            const aSelected = referenceEditDraft.familyIds.includes(a.id);
                            const bSelected = referenceEditDraft.familyIds.includes(b.id);
                            return Number(bSelected) - Number(aSelected) || a.name.localeCompare(b.name);
                          })
                          .map(family => ({ family }))}
                        selectedValues={referenceEditDraft.familyIds}
                        onSelect={({ family }) => setReferenceEditDraft(prev => {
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
                        query={referenceEditDraft.facetQuery}
                        onQueryChange={value => setReferenceEditDraft(prev => ({ ...prev, facetQuery: value }))}
                        placeholder="Search facets or families…"
                        inputClassName="mt-1 h-8 w-full rounded-md border border-borderline bg-white text-xs text-ink placeholder:text-stone-400"
                        listClassName="mt-1.5 max-h-32 overflow-y-auto rounded-md border border-borderline bg-white p-1"
                        items={FLAT_SUBS
                          .filter(({ family, sub }) => {
                            const q = (referenceEditDraft.facetQuery || "").trim().toLowerCase();
                            return !q || sub.name.toLowerCase().includes(q) || family.name.toLowerCase().includes(q) ||
                              `${family.name} · ${sub.name}`.toLowerCase().includes(q);
                          })
                          .sort((a, b) => {
                            const aSelected = referenceEditDraft.facetRefs.includes(a.sub.ref);
                            const bSelected = referenceEditDraft.facetRefs.includes(b.sub.ref);
                            return Number(bSelected) - Number(aSelected) || a.sub.name.localeCompare(b.sub.name);
                          })
                          .slice(0, 159)}
                        selectedValues={referenceEditDraft.facetRefs}
                        onSelect={({ family, sub }) => setReferenceEditDraft(prev => {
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
                      onClick={() => {
                        setReferenceEditId(null);
                        setReferenceEditDraft(null);
                      }}
                      className="h-8 rounded-md border border-borderline px-2.5 text-xs text-mutedink"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveReferenceEdit}
                      className="h-8 rounded-md bg-ink px-2.5 text-xs font-medium text-white"
                    >
                      Save
                    </button>
                  </div>
            </ModalShell>
          )}

          {jsonEditorOpen && (
            <ModalShell
              title="Reference JSON Database"
              titleId="json-db-editor-title"
              subtitle={<>Edit entries, notes, <code>familyIds</code>, or <code>facetRefs</code> directly. Saving replaces the current database.</>}
              maxWidth="max-w-4xl"
              onClose={() => setJsonEditorOpen(false)}
              closeLabel="Close JSON DB editor"
              bodyClassName="flex flex-1 flex-col gap-3 overflow-y-auto p-5"
              footer={
                <>
                  <button
                    type="button"
                    onClick={handleDeleteAllReferences}
                    disabled={references.length === 0}
                    className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <i className="fa-solid fa-trash" aria-hidden="true"></i> Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setJsonEditorOpen(false)}
                    className="h-9 rounded-lg border border-borderline bg-white px-4 text-xs font-medium text-mutedink hover:text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenJsonEditor}
                    className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveJsonEditor}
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
                        onClick={handleFormatJsonEditor}
                        className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
                      >
                        Format JSON
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyJsonEditor}
                        className="h-8 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink hover:bg-stone-100"
                      >
                        {jsonEditorCopied ? "Copied" : "Copy JSON"}
                      </button>
                    </div>
                    <span className="text-[11px] text-mutedink">
                      Stored key: <code>{STORAGE_KEY}</code>
                    </span>
                  </div>

                  {jsonEditorError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                      {jsonEditorError}
                    </div>
                  )}

                  <textarea
                    value={jsonEditorText}
                    onChange={e => {
                      setJsonEditorText(e.target.value);
                      if (jsonEditorError) setJsonEditorError("");
                    }}
                    spellCheck={false}
                    aria-label="Reference JSON database editor"
                    className="min-h-[48vh] w-full flex-1 rounded-xl border border-borderline bg-parchment/50 p-3 font-mono text-xs leading-relaxed text-ink focus:border-ink focus:bg-white focus:outline-none"
                  />
            </ModalShell>
          )}
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(<App />);
