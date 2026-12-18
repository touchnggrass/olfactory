const GENDER_FILTER_OPTIONS = ["Masculine", "Feminine", "Unisex"];
const { useState, useMemo, useEffect, useRef, useCallback } = React;

function parseIdConversionTable(text) {
  const input = text.trim().replace(/^\uFEFF/, "");
  if (!input) throw new Error("Paste or import a conversion table first.");

  const families = Object.create(null);
  const facets = Object.create(null);
  const addMapping = (kind, from, to) => {
    if (typeof from !== "string" || !from.trim() || typeof to !== "string" || !to.trim()) {
      throw new Error("Every conversion must have non-empty source and destination IDs.");
    }
    const source = from.trim();
    const target = to.trim();
    const map = kind === "family" ? families : facets;
    if (Object.prototype.hasOwnProperty.call(map, source)) {
      throw new Error(`The ${kind} ID "${source}" appears more than once in the conversion table.`);
    }
    if (kind === "family" && !FAMILIES.some(family => family.id === target)) {
      throw new Error(`Destination family ID "${target}" does not exist in the current taxonomy.`);
    }
    if (kind === "facet" && !SUB_LOOKUP[target]) {
      throw new Error(`Destination facet ref "${target}" does not exist in the current taxonomy.`);
    }
    map[source] = target;
  };

  if (input.startsWith("{")) {
    let parsed;
    try {
      parsed = JSON.parse(input);
    } catch (error) {
      throw new Error(`Invalid conversion-table JSON: ${error.message}`);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error('JSON conversion tables must be an object with "families" and/or "facets" maps.');
    }
    for (const [kind, field] of [["family", "families"], ["facet", "facets"]]) {
      if (parsed[field] === undefined) continue;
      const sourceMap = parsed[field];
      if (!sourceMap || typeof sourceMap !== "object" || Array.isArray(sourceMap)) {
        throw new Error(`The "${field}" conversion map must be an object of old IDs to new IDs.`);
      }
      for (const [from, to] of Object.entries(sourceMap)) {
        addMapping(kind, from, to);
      }
    }
  } else {
    const parseRow = line => {
      const cells = [];
      let cell = "";
      let quoted = false;
      for (let index = 0; index < line.length; index += 1) {
        const character = line[index];
        if (character === '"') {
          if (quoted && line[index + 1] === '"') {
            cell += '"';
            index += 1;
          } else {
            quoted = !quoted;
          }
        } else if (character === "," && !quoted) {
          cells.push(cell.trim());
          cell = "";
        } else {
          cell += character;
        }
      }
      if (quoted) throw new Error("The conversion CSV contains an unclosed quoted field.");
      cells.push(cell.trim());
      return cells;
    };
    const rows = input.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const header = rows.length ? parseRow(rows[0]).map(value => value.toLowerCase()) : [];
    if (header.join(",") !== "type,from,to") {
      throw new Error('CSV tables must use the header "type,from,to".');
    }
    for (const row of rows.slice(1)) {
      const [type, from, to, ...extra] = parseRow(row);
      const normalizedType = typeof type === "string" ? type.toLowerCase() : "";
      if (extra.length || !["family", "facet"].includes(normalizedType)) {
        throw new Error(`Invalid conversion row "${row}". Use type "family" or "facet", then from and to IDs.`);
      }
      addMapping(normalizedType, from, to);
    }
  }

  if (Object.keys(families).length + Object.keys(facets).length === 0) {
    throw new Error("The conversion table must contain at least one family or facet mapping.");
  }
  return { families, facets };
}

function migrateReferenceDatabaseIds(database, conversions) {
  const isPlainObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const references = Array.isArray(database)
    ? database
    : isPlainObject(database) && Array.isArray(database.references)
      ? database.references
      : null;
  if (!references) {
    throw new Error('The JSON database must be an array or an object with a "references" array.');
  }

  const migrateTargetKey = value => {
    if (typeof value !== "string") return value;
    if (value.startsWith("family:")) {
      const oldId = value.slice("family:".length);
      return conversions.families[oldId] ? `family:${conversions.families[oldId]}` : value;
    }
    return conversions.facets[value] || value;
  };
  const migrateFields = (value, field = "") => {
    if (Array.isArray(value)) {
      if (field === "familyIds") return value.map(id => conversions.families[id] || id);
      if (field === "facetRefs") return value.map(ref => conversions.facets[ref] || ref);
      if (["targetKeys", "secondaryTargetKeys"].includes(field)) return value.map(migrateTargetKey);
      return value.map(item => migrateFields(item));
    }
    if (!isPlainObject(value)) {
      if (["familyId", "primaryFamily"].includes(field) && typeof value === "string") {
        return conversions.families[value] || value;
      }
      if (["facetRef", "subfamilyRef", "primaryFacet"].includes(field) && typeof value === "string") {
        return conversions.facets[value] || value;
      }
      return field === "targetKey" ? migrateTargetKey(value) : value;
    }
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [
      key,
      migrateFields(child, key)
    ]));
  };

  let changedCount = 0;
  const migratedReferences = references.map(reference => {
    const migrated = migrateFields(reference);
    if (JSON.stringify(migrated) !== JSON.stringify(reference)) changedCount += 1;
    return migrated;
  });
  const migratedDatabase = Array.isArray(database)
    ? migratedReferences
    : { ...database, references: migratedReferences };
  return { database: migratedDatabase, changedCount };
}

function hasUnresolvedReferenceIds(reference) {
  if (!reference || typeof reference !== "object") return false;
  const knownFamily = id => FAMILIES.some(family => family.id === id);
  const knownFacet = ref => Boolean(SUB_LOOKUP[ref]);
  const familyIds = [
    ...(Array.isArray(reference.familyIds) ? reference.familyIds : []),
    reference.familyId,
    reference.primaryFamily
  ].filter(id => typeof id === "string");
  const facetRefs = [
    ...(Array.isArray(reference.facetRefs) ? reference.facetRefs : []),
    reference.facetRef,
    reference.subfamilyRef,
    reference.primaryFacet
  ].filter(ref => typeof ref === "string");
  const targetKeys = [
    reference.targetKey,
    ...(Array.isArray(reference.targetKeys) ? reference.targetKeys : []),
    ...(Array.isArray(reference.secondaryTargetKeys) ? reference.secondaryTargetKeys : [])
  ].filter(key => typeof key === "string" && key);
  return familyIds.some(id => !knownFamily(id)) ||
    facetRefs.some(ref => !knownFacet(ref)) ||
    targetKeys.some(key => key.startsWith("family:")
      ? !knownFamily(key.slice("family:".length))
      : !knownFacet(key));
}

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
  const [jsonEditorStatus, setJsonEditorStatus] = useState("");
  const [idConversionText, setIdConversionText] = useState("");
  const [jsonEditorCopied, setJsonEditorCopied] = useState(false);
  const [pasteImportOpen, setPasteImportOpen] = useState(false);
  const [pasteImportText, setPasteImportText] = useState("");
  const [pasteImportError, setPasteImportError] = useState("");
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [storedReferences, setStoredReferences] = useStoredState(STORAGE_KEY, []);
  const references = useMemo(
    () => mergeDuplicateReferences(storedReferences),
    [storedReferences]
  );
  const setReferences = useCallback(updater => {
    setStoredReferences(previous => mergeDuplicateReferences(
      typeof updater === "function" ? updater(previous) : updater
    ));
  }, [setStoredReferences]);
  const fileInputRef = useRef(null);
  const mobileImportMenuRef = useRef(null);
  const jsonDbMenuRef = useRef(null);
  const mobileJsonDbMenuRef = useRef(null);

  const closeUtilityMenus = useCallback(() => {
    if (mobileImportMenuRef.current) mobileImportMenuRef.current.open = false;
    if (jsonDbMenuRef.current) jsonDbMenuRef.current.open = false;
    if (mobileJsonDbMenuRef.current) mobileJsonDbMenuRef.current.open = false;
    setMobileToolsOpen(false);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const filteredReferences = useMemo(
    () => filterReferencesByGender(references, genderFilters),
    [references, genderFilters]
  );

  useEffect(() => {
    if (
      !storedReferences.some(hasUnresolvedReferenceIds) &&
      (
        references.length !== storedReferences.length ||
        storedReferences.some(item => typeof item?.concentration !== "string")
      )
    ) {
      setStoredReferences(references);
    }
  }, [references, storedReferences, setStoredReferences]);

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
    const existing = references.find(item =>
      getReferenceIdentityKey(item) === getReferenceIdentityKey(newItem)
    );
    setReferences(prev => {
      const current = prev.find(item =>
        getReferenceIdentityKey(item) === getReferenceIdentityKey(newItem)
      );
      if (!current) return [newItem, ...prev];
      return prev.map(item => item.id === current.id
        ? mergeDuplicateReferences([item, newItem])[0]
        : item);
    });
    setReferenceEditId(existing?.id || newItem.id);
  }, [references, setReferences]);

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
      concentration: item.concentration ?? "",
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
      concentration: referenceEditDraft.concentration.trim(),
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
      concentration: referenceEditDraft.concentration.trim(),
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
            concentration: r.concentration ?? "",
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
            concentration: r.concentration ?? "",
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
    (text, onError = message => window.alert(message)) => {
      try {
        const parsed = JSON.parse(text);
        const { normalized, skippedCount } = normalizeReferenceImport(parsed, []);

        if (normalized.length === 0) {
          onError("No valid fragrance entries found in the JSON.");
          return false;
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

        const incoming = mergeDuplicateReferences(normalized);
        setReferences(prev => {
          const previousKeys = new Set(prev.map(getReferenceIdentityKey));
          const additions = incoming.filter(item => !previousKeys.has(getReferenceIdentityKey(item)));
          return [...additions, ...prev, ...incoming];
        });
        if (normalized.length === 1) {
          const existing = references.find(item =>
            getReferenceIdentityKey(item) === getReferenceIdentityKey(normalized[0])
          );
          setReferenceEditId(existing?.id || normalized[0].id);
        }
        return true;
      } catch (err) {
        console.error("Failed to import JSON:", err);
        onError("Could not import this JSON. Check its format and try again.");
        return false;
      }
    },
    [references, setReferences]
  );

  const handleImportJson = useCallback(
    e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => importJsonText(ev.target.result);
      reader.onerror = () => window.alert("Could not read this file. Please try another JSON file.");
      reader.readAsText(file);
      e.target.value = "";
    },
    [importJsonText]
  );

  const handleOpenJsonEditor = useCallback(() => {
    const formatted = JSON.stringify(
      {
        taxonomyVersion: TAXONOMY_META.version,
        totalReferenceFragrances: storedReferences.length,
        references: storedReferences
      },
      null,
      2
    );
    setJsonEditorText(formatted);
    setJsonEditorError("");
    setJsonEditorStatus("");
    setIdConversionText("");
    setJsonEditorCopied(false);
    setJsonEditorOpen(true);
  }, [storedReferences]);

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

  const handleApplyIdConversions = useCallback(() => {
    try {
      const conversions = parseIdConversionTable(idConversionText);
      const database = JSON.parse(jsonEditorText);
      const { database: migrated, changedCount } =
        migrateReferenceDatabaseIds(database, conversions);
      if (changedCount === 0) {
        throw new Error("No saved IDs matched the conversion table. Check the source IDs and try again.");
      }
      setJsonEditorText(JSON.stringify(migrated, null, 2));
      setJsonEditorError("");
      setJsonEditorStatus(
        `Updated IDs in ${changedCount} reference${changedCount === 1 ? "" : "s"}. Review the database, then Save to persist.`
      );
    } catch (error) {
      setJsonEditorError(error.message || "Could not apply the conversion table.");
      setJsonEditorStatus("");
    }
  }, [idConversionText, jsonEditorText]);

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

  const handleImportFile = useCallback(() => {
    closeUtilityMenus();
    fileInputRef.current?.click();
  }, [closeUtilityMenus]);

  const handleDesktopImport = useCallback(async () => {
    closeUtilityMenus();

    let clipboardText = "";
    try {
      if (navigator.clipboard?.readText) {
        clipboardText = (await navigator.clipboard.readText()).trim();
      }
    } catch (err) {
      console.warn("Clipboard read unavailable; opening the file picker.", err);
    }

    if (!clipboardText) {
      handleImportFile();
      return;
    }

    try {
      if (/^https?:\/\//i.test(clipboardText)) {
        const source = detectSourcePlatform(clipboardText);
        if (source) {
          const extracted = await fetchAndParseFragranceUrl(clipboardText);
          handleAddReference({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            targetKey: "",
            targetKeys: [],
            familyIds: [],
            facetRefs: [],
            secondaryTargetKeys: [],
            url: extracted.url,
            source: extracted.source,
            name: extracted.name,
            brand: extracted.brand,
            gender: "Unisex",
            imageUrl: extracted.imageUrl,
            notes: extracted.notes,
            addedAt: new Date().toISOString()
          });
          setActiveView("references");
          return;
        }

        const response = await fetch(clipboardText);
        if (!response.ok) {
          throw new Error(`The link returned HTTP ${response.status}.`);
        }
        clipboardText = await response.text();
      }

      const parsed = JSON.parse(clipboardText);
      if (!Array.isArray(parsed) && (!parsed || typeof parsed !== "object")) {
        handleImportFile();
        return;
      }
      importJsonText(clipboardText);
    } catch (err) {
      console.warn("Clipboard content could not be imported; opening the file picker.", err);
      handleImportFile();
    }
  }, [closeUtilityMenus, handleImportFile, handleAddReference, importJsonText]);

  const handleReadClipboardForImport = useCallback(async () => {
    try {
      if (!navigator.clipboard?.readText) {
        setPasteImportError("Clipboard access is unavailable here. Tap the text box, then press and hold to paste.");
        return;
      }
      let text = (await navigator.clipboard.readText()).trim();
      if (!text) {
        setPasteImportError("The clipboard is empty. Tap the text box, then press and hold to paste JSON.");
        return;
      }
      if (/^https?:\/\//i.test(text)) {
        const response = await fetch(text);
        if (!response.ok) {
          throw new Error(`The link returned HTTP ${response.status}.`);
        }
        text = await response.text();
      }
      setPasteImportText(text);
      setPasteImportError("");
    } catch (err) {
      console.warn("Clipboard read unavailable; use the text field's Paste action.", err);
      setPasteImportError(
        err.message || "Clipboard access was denied. Tap the text box, then press and hold to paste JSON."
      );
    }
  }, []);

  const handlePasteImport = useCallback(() => {
    const imported = importJsonText(pasteImportText, setPasteImportError);
    if (imported) {
      setPasteImportOpen(false);
      setPasteImportText("");
      setPasteImportError("");
    }
  }, [importJsonText, pasteImportText]);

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
        (refItem.concentration || "").toLowerCase().includes(q) ||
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
      <header className="sticky top-0 z-40 border-b border-borderline bg-parchment/95 backdrop-blur pt-[env(safe-area-inset-top)]">
        <div className="responsive-header mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-3 py-2 sm:gap-4 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div>
              <span className="font-editorial text-base font-semibold tracking-tight text-ink sm:text-lg">
                <a href="/olfactory">Olfactory</a>
              </span>
            </div>
            <ToggleButtonGroup label="Main navigation" className="inline-flex flex-shrink-0 items-center rounded-lg bg-parchment p-1">
              <ToggleButton
                variant="custom"
                onClick={() => {
                  setActiveView("wheel");
                  setMobileToolsOpen(false);
                }}
                active={activeView === "wheel"}
                className="rounded-md px-2 py-1 text-[11px] font-medium transition-colors sm:px-2.5 sm:text-xs"
                activeClassName="bg-white text-ink shadow-sm"
                inactiveClassName="text-mutedink hover:text-ink"
              >
                Wheel
              </ToggleButton>
              <ToggleButton
                variant="custom"
                onClick={() => {
                  setActiveView("references");
                  setMobileToolsOpen(false);
                }}
                active={activeView === "references"}
                className="rounded-md px-2 py-1 text-[11px] font-medium transition-colors sm:px-2.5 sm:text-xs"
                activeClassName="bg-white text-ink shadow-sm"
                inactiveClassName="text-mutedink hover:text-ink"
              >
                {references.length === 1 ? "Reference" : "References"} <strong className="font-semibold text-ink">{references.length}</strong>
              </ToggleButton>
              <ToggleButton
                variant="custom"
                onClick={() => setMobileToolsOpen(current => !current)}
                active={mobileToolsOpen}
                aria-label="Tools"
                aria-expanded={mobileToolsOpen}
                className="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-medium transition-colors sm:hidden"
                activeClassName="bg-white text-ink shadow-sm"
                inactiveClassName="text-mutedink hover:text-ink"
              >
                <i className="fa-solid fa-ellipsis" aria-hidden="true" />
              </ToggleButton>
            </ToggleButtonGroup>
          </div>

          <div className={`responsive-header-actions ${mobileToolsOpen ? "flex" : "hidden"} flex-wrap items-center justify-between gap-2 sm:flex sm:justify-end`}>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,text/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <div className="hidden flex-wrap items-center justify-end gap-2 sm:flex">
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
              <button
                type="button"
                onClick={handleDesktopImport}
                aria-label="Import from clipboard or file"
                title="Import clipboard JSON or fragrance URL; choose a file if the clipboard is empty"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100"
              >
                <i className="fa-solid fa-file-import" aria-hidden="true" />
                Import
              </button>
              <details ref={jsonDbMenuRef} className="relative">
                <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100 [&::-webkit-details-marker]:hidden">
                  JSON DB
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
                  </svg>
                </summary>
                <div className="absolute right-0 z-50 mt-1.5 w-44 rounded-lg border border-borderline bg-white p-1 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      closeUtilityMenus();
                      handleExportJson("download");
                    }}
                    className="block w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                  >
                    <i className="fa-solid fa-file-export pr-1" aria-hidden="true" /> Download JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportJson("copy")}
                    className="block w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                  >
                    <i className="fa-regular fa-copy pr-1" aria-hidden="true" /> {referenceExportCopied ? "Copied" : "Copy JSON"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeUtilityMenus();
                      handleOpenJsonEditor();
                    }}
                    aria-label="Edit database"
                    title="Edit database"
                    className="block h-8 w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                  >
                    <i className="fa-solid fa-pen pr-1" aria-hidden="true" /> Edit
                  </button>
                </div>
              </details>
            </div>
            {mobileToolsOpen && (
              <div className="flex basis-full flex-wrap items-center gap-2 sm:hidden">
                <button
                  type="button"
                  onClick={() => {
                    closeUtilityMenus();
                    setTheme(current => current === "dark" ? "light" : "dark");
                  }}
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100"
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
                </button>
                <details ref={mobileImportMenuRef} className="relative">
                  <summary
                    aria-label="Import reference data"
                    className="inline-flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100 [&::-webkit-details-marker]:hidden"
                  >
                    <i className="fa-solid fa-file-import" aria-hidden="true" />
                    Import
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
                    </svg>
                  </summary>
                  <div aria-label="Import options" className="absolute left-0 z-50 mt-1.5 w-52 rounded-lg border border-borderline bg-white p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => {
                        closeUtilityMenus();
                        setPasteImportText("");
                        setPasteImportError("");
                        setPasteImportOpen(true);
                      }}
                      className="block min-h-11 w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-regular fa-clipboard pr-2" aria-hidden="true" /> Paste JSON
                    </button>
                    <button
                      type="button"
                      onClick={handleImportFile}
                      className="block min-h-11 w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-solid fa-folder-open pr-2" aria-hidden="true" /> Import file
                    </button>
                  </div>
                </details>
                <details ref={mobileJsonDbMenuRef} className="relative">
                  <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-borderline bg-white px-3 text-xs font-medium text-ink transition-colors hover:bg-stone-100 [&::-webkit-details-marker]:hidden">
                    JSON DB
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
                    </svg>
                  </summary>
                  <div className="absolute right-0 z-50 mt-1.5 w-44 rounded-lg border border-borderline bg-white p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => {
                        closeUtilityMenus();
                        handleExportJson("download");
                      }}
                      className="block w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-solid fa-file-export pr-1" aria-hidden="true" /> Download JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportJson("copy")}
                      className="block w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-regular fa-copy pr-1" aria-hidden="true" /> {referenceExportCopied ? "Copied" : "Copy JSON"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeUtilityMenus();
                        handleOpenJsonEditor();
                      }}
                      className="block h-8 w-full rounded-md px-3 py-2 text-left text-xs text-ink hover:bg-parchment"
                    >
                      <i className="fa-solid fa-pen pr-1" aria-hidden="true" /> Edit
                    </button>
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="responsive-main mx-auto w-full max-w-[1600px] flex-1 space-y-4 px-2 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-3 sm:space-y-5 sm:px-6 sm:pt-6">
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
        <ReferenceEditDialog
          reference={references.find(reference => reference.id === referenceEditId)}
          draft={referenceEditDraft}
          setDraft={setReferenceEditDraft}
          referenceJsonVisible={referenceJsonVisible}
          onToggleJson={() => setReferenceJsonVisible(prev => !prev)}
          referenceJsonCopied={referenceJsonCopied}
          onCopyReferenceJson={handleCopyReferenceJson}
          referenceJsonPreview={referenceJsonPreview}
          onClose={() => {
            setReferenceEditId(null);
            setReferenceEditDraft(null);
          }}
          onSave={saveReferenceEdit}
        />
      )}

      <PasteJsonImportDialog
        open={pasteImportOpen}
        text={pasteImportText}
        error={pasteImportError}
        onTextChange={event => {
          setPasteImportText(event.target.value);
          if (pasteImportError) setPasteImportError("");
        }}
        onReadClipboard={handleReadClipboardForImport}
        onImport={handlePasteImport}
        onClose={() => {
          setPasteImportOpen(false);
          setPasteImportError("");
        }}
      />

      <ReferenceJsonEditorDialog
        open={jsonEditorOpen}
        referenceCount={references.length}
        text={jsonEditorText}
        error={jsonEditorError}
        status={jsonEditorStatus}
        copied={jsonEditorCopied}
        conversionText={idConversionText}
        onTextChange={event => {
          setJsonEditorText(event.target.value);
          if (jsonEditorError) setJsonEditorError("");
          if (jsonEditorStatus) setJsonEditorStatus("");
        }}
        onConversionTextChange={event => {
          setIdConversionText(event.target.value);
          if (jsonEditorError) setJsonEditorError("");
          if (jsonEditorStatus) setJsonEditorStatus("");
        }}
        onApplyConversions={handleApplyIdConversions}
        onFormat={handleFormatJsonEditor}
        onCopy={handleCopyJsonEditor}
        onDeleteAll={handleDeleteAllReferences}
        onReset={handleOpenJsonEditor}
        onSave={handleSaveJsonEditor}
        onClose={() => setJsonEditorOpen(false)}
      />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
