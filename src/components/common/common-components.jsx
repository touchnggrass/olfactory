function FamilyFacetChip({
  family,
  sub,
  onClick,
  onRemove,
  selected,
  compact = false,
  variant = "chip",
  showType = false,
  title,
  className = ""
}) {
  const isFacet = Boolean(sub);
  const label = isFacet ? sub.name : family.name;
  const color = isFacet ? SUB_PALETTE[sub.ref]?.base : FAMILY_PALETTE[family.id]?.base;
  const typeLabel = showType ? `${isFacet ? "Facet" : "Family"} · ` : "";
  const commonClass = variant === "plain"
    ? "inline-flex items-center gap-1.5 text-mutedink"
    : compact
      ? "inline-flex h-auto min-h-6 items-center gap-1.5 rounded-full border border-borderline bg-parchment px-2 text-xs text-ink hover:border-ink/40 sm:h-6"
      : "inline-flex h-6 min-w-0 max-w-full items-center gap-1.5 rounded-full border border-borderline bg-parchment px-2 text-xs text-ink transition-colors hover:border-ink/40";
  const removeWrapperClass =
    "inline-flex max-w-full items-center overflow-hidden rounded-full border border-borderline bg-parchment text-xs text-ink";
  const content = (
    <>
      <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: color || "#aaa" }} />
      <span className={`min-w-0 ${compact ? "whitespace-normal break-words sm:truncate" : "truncate"}`}>{typeLabel}{label}</span>
    </>
  );
  const selectionProps = selected === undefined ? {} : { "aria-pressed": selected };
  const chip = onClick ? (
    <button
      type="button"
      onClick={onClick}
      title={title || `Open ${label} ${isFacet ? "facet" : "family"} on wheel`}
      className={`${onRemove ? "inline-flex h-6 min-w-0 items-center gap-1.5 whitespace-nowrap px-2 text-xs hover:underline" : commonClass} ${className}`}
      {...selectionProps}
    >
      {content}
    </button>
  ) : (
    <span className={`${commonClass} ${className}`} title={title}>
      {content}
    </span>
  );

  if (!onRemove) return chip;
  return (
    <span className={removeWrapperClass}>
      {chip}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${isFacet ? "facet" : "family"} ${label}`}
        title={`Remove ${isFacet ? "facet" : "family"} ${label}`}
        className="mr-1.5 h-5 w-5 flex-shrink-0 font-semibold text-mutedink hover:text-red-600"
      >
        <i className="fa-solid fa-xmark" aria-hidden="true" />
      </button>
    </span>
  );
}

function FamilyFacetChipList({
  items,
  onOpenTarget,
  onRemove,
  compact = false,
  showType = false,
  separateFamilies = false,
  className = ""
}) {
  if (items.length === 0) return null;
  const groupedItems = [];
  if (separateFamilies) {
    const groupsByFamily = new Map();
    items.forEach(item => {
      const familyId = item.family.id;
      let group = groupsByFamily.get(familyId);
      if (!group) {
        group = { familyId, items: [] };
        groupsByFamily.set(familyId, group);
        groupedItems.push(group);
      }
      group.items.push(item);
    });
  }
  const renderChip = item => {
    const targetKey = item.sub ? item.sub.ref : `family:${item.family.id}`;
    return (
      <FamilyFacetChip
        key={targetKey}
        family={item.family}
        sub={item.sub}
        compact={compact}
        showType={showType}
        onClick={onOpenTarget ? () => onOpenTarget(targetKey) : undefined}
        onRemove={onRemove ? () => onRemove(item) : undefined}
      />
    );
  };

  return (
    <div className={`${separateFamilies
      ? "flex max-w-full flex-col items-start gap-1"
      : "flex max-w-full flex-wrap items-center gap-1"} ${className}`}>
      {separateFamilies
        ? groupedItems.map(group => (
          <div key={group.familyId} className="flex max-w-full flex-wrap items-center gap-1">
            {group.items.map(renderChip)}
          </div>
        ))
        : items.map(renderChip)}
    </div>
  );
}

function NoteChip({ note, tier, className = "" }) {
  const tierClass = tier
    ? ""
    : "border border-borderline text-mutedink";
  const style = tier
    ? {
      backgroundColor: `rgb(var(--color-note-${tier}))`,
      color: `rgb(var(--color-note-${tier}-text))`
    }
    : undefined;
  return (
    <span
      className={`rounded-full px-2 py-0.5 ${tierClass} ${className}`}
      style={style}
    >
      {note}
    </span>
  );
}

function NoteList({ notes = {}, mode = "all", limit, className = "flex flex-wrap gap-1" }) {
  const noteData = notes || {};
  const tiers = ["top", "heart", "base"];
  const tieredNotes = tiers.flatMap(tier =>
    (noteData[tier] || []).map(note => ({ note, tier }))
  );
  const entries = mode === "pyramid"
    ? tieredNotes
    : mode === "combined"
      ? [...tieredNotes, ...(noteData.all || []).map(note => ({ note, tier: undefined }))]
      : (noteData.all || []).map(note => ({ note, tier: undefined }));
  const seen = new Set();
  const uniqueEntries = entries.filter(entry => {
    if (seen.has(entry.note)) return false;
    seen.add(entry.note);
    return true;
  });
  const visibleEntries = limit === undefined ? uniqueEntries : uniqueEntries.slice(0, limit);

  if (visibleEntries.length === 0) return null;
  return (
    <div className={className}>
      {visibleEntries.map(({ note, tier }) => (
        <NoteChip key={note} note={note} tier={tier} />
      ))}
    </div>
  );
}

function GenderIcon({ gender }) {
  const normalizedGender = String(gender || "").toLowerCase();
  if (normalizedGender === "masculine") {
    return <i className="fa-solid fa-mars" style={{ color: "#78AFE3" }} aria-label="Masculine" title="Masculine" />;
  }
  if (normalizedGender === "feminine") {
    return <i className="fa-solid fa-venus" style={{ color: "#E98CB5" }} aria-label="Feminine" title="Feminine" />;
  }
  if (normalizedGender === "unisex") {
    return <i className="fa-solid fa-venus-mars" style={{ color: "#58C89B" }} aria-label="Unisex" title="Unisex" />;
  }
  return <i className="fa-solid fa-venus-and-mars" style={{ color: "#A78BFA" }} aria-label="All genders" title="All genders" />;
}

function GenderChip({
  gender = "Unisex",
  variant = "text",
  showIcon = true,
  showText = true,
  className = ""
}) {

  const chipClass = variant === "chip"
    ? "inline-flex h-6 items-center rounded-full px-2 py-0.5 gap-1.5 bg-parchment text-[10px] text-ink"
    : "inline-flex items-center gap-1.5 text-mutedink";
  return (
    <span className={`${chipClass} ${className}`}>
      {showIcon && <GenderIcon gender={gender} />}
      {showText && gender}
    </span>
  );
}

function ConcentrationChip({
  concentration = "",
  variant = "chip",
  className = ""
}) {
  if (!concentration) return null;
  const chipClass = variant === "chip"
    ? "rounded-full border border-borderline px-2 py-0.5 text-mutedink"
    : "inline-flex items-center";
  return (
    <span className={`${chipClass} text-mutedink ${className}`}>
      {String(concentration).toLocaleLowerCase()}
    </span>
  );
}

function ReferenceSourceChip({ source = "Source", href, className = "" }) {
  if (!href) return null;
  const label = `Open ${source} reference`;
  const chipClass = `inline-flex h-8 w-8 items-center justify-center rounded-md text-mutedink hover:bg-stone-100 hover:text-ink ${className}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={chipClass}
    >
      <i className="fa-solid fa-spray-can-sparkles" aria-hidden="true" />
    </a>
  );
}

function BrandChip({ brand, onClick, className = "", wrap = false }) {
  if (!brand) return null;
  const isInteractive = typeof onClick === "function";
  const chipClass = `inline-flex max-w-full items-center rounded-full text-xs text-ink transition-colors ${isInteractive ? "cursor-pointer hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" : ""} ${className}`;
  return (
    <span
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={isInteractive ? event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick(event);
        }
      } : undefined}
      aria-label={isInteractive ? `Show fragrances by ${brand}` : undefined}
      title={isInteractive ? `Show fragrances by ${brand}` : undefined}
      className={chipClass}
    >
      <span className={wrap ? "min-w-0 whitespace-normal break-words sm:truncate" : "truncate"}>{brand}</span>
    </span>
  );
}

function FragranceImage({
  src,
  name,
  source = "Ref",
  imageClassName = "remove-img-bg",
  fallbackClassName = "px-1 text-center text-[10px] font-medium text-mutedink",
  buttonClassName = "h-full w-full",
  onActivate
}) {
  const sourceLabel = source || "Ref";
  if (!src) {
    return <span className={fallbackClassName}>{sourceLabel}</span>;
  }

  const image = (
    <img
      src={src}
      alt={name || "Fragrance bottle"}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      className={imageClassName}
      onError={event => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = `https://placehold.co/120x160/f5f3ee/696863?text=${encodeURIComponent(sourceLabel)}`;
      }}
    />
  );

  return onActivate ? (
    <button
      type="button"
      onClick={onActivate}
      aria-label={`Edit ${name || "reference fragrance"}`}
      title="Edit reference"
      className={buttonClassName}
    >
      {image}
    </button>
  ) : image;
}
