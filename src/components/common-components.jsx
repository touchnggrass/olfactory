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
      ? "inline-flex h-6 items-center gap-1.5 rounded-full border border-borderline bg-parchment px-2 text-[10px] text-ink hover:border-ink/40"
      : "inline-flex h-6 min-w-0 max-w-full items-center gap-1.5 rounded-full border border-borderline bg-parchment px-2 text-[10px] text-ink transition-colors hover:border-ink/40";
  const removeWrapperClass =
    "inline-flex max-w-full items-center overflow-hidden rounded-full border border-borderline bg-parchment text-[10px] text-ink";
  const content = (
    <>
      <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: color || "#aaa" }} />
      <span className="min-w-0 truncate">{typeLabel}{label}</span>
    </>
  );
  const selectionProps = selected === undefined ? {} : { "aria-pressed": selected };
  const chip = onClick ? (
    <button
      type="button"
      onClick={onClick}
      title={title || `Open ${label} ${isFacet ? "facet" : "family"} on wheel`}
      className={`${onRemove ? "inline-flex h-6 min-w-0 items-center gap-1.5 whitespace-nowrap px-2 hover:underline" : commonClass} ${className}`}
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
  className = "flex max-w-full flex-wrap items-center gap-1"
}) {
  if (items.length === 0) return null;
  return (
    <div className={className}>
      {items.map(item => {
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
      })}
    </div>
  );
}

function FamilyFacetList({
  items,
  selectedValues = [],
  onSelect,
  onItemMouseDown,
  className = "space-y-0.5",
  itemClassName = "",
  size = "md"
}) {
  const selected = selectedValues instanceof Set ? selectedValues : new Set(selectedValues);
  return (
    <div className={className}>
      {items.map(item => {
        const isFacet = Boolean(item.sub);
        const key = isFacet ? item.sub.ref : item.family.id;
        const isSelected = selected.has(key);
        const color = isFacet
          ? SUB_PALETTE[item.sub.ref]?.base
          : FAMILY_PALETTE[item.family.id]?.base;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect?.(item)}
            onMouseDown={event => onItemMouseDown?.(event, item)}
            aria-pressed={isSelected}
            className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left ${size === "sm" ? "text-[10px]" : "text-xs"} ${isSelected ? "bg-parchment font-semibold text-ink" : "text-mutedink hover:bg-parchment/70"} ${itemClassName}`}
          >
            <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: color || "#aaa" }} />
            <span className="min-w-0 flex-1 truncate text-ink">
              {isFacet ? item.sub.name : item.family.name}
            </span>
            {isFacet && <span className="truncate text-[10px] text-mutedink">{item.family.name}</span>}
            {isSelected && <i className="fa-solid fa-check text-[10px]" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

function FamilyFacetSelector({
  items,
  selectedValues = [],
  onSelect,
  onItemMouseDown,
  onInputFocus,
  query = "",
  onQueryChange,
  ariaLabel,
  inputRole,
  inputExpanded,
  placeholder = "Search families or facets…",
  showList = true,
  leadingColor,
  inputClassName = "h-8 w-full rounded-md border border-borderline bg-white text-xs text-ink placeholder:text-stone-400",
  listClassName = "mt-1.5 max-h-32 overflow-y-auto rounded-md border border-borderline bg-white p-1",
  size = "md",
  emptyMessage = "No matching families or facets",
  className = ""
}) {
  return (
    <div className={`relative ${className}`}>
      {leadingColor && (
        <span
          className="pointer-events-none absolute left-2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: leadingColor }}
        />
      )}
      <input
        type="search"
        aria-label={ariaLabel}
        role={inputRole}
        aria-expanded={inputExpanded}
        value={query}
        onFocus={onInputFocus}
        onChange={event => onQueryChange?.(event.target.value)}
        placeholder={placeholder}
        className={`${leadingColor ? "pl-5.5 pr-2" : "px-2"} ${inputClassName}`}
      />
      {showList && (
        <div className={listClassName}>
          <FamilyFacetList
            items={items}
            selectedValues={selectedValues}
            onSelect={onSelect}
            onItemMouseDown={onItemMouseDown}
            size={size}
          />
          {items.length === 0 && (
            <p className="px-2.5 py-2 text-[10px] text-mutedink">{emptyMessage}</p>
          )}
        </div>
      )}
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

function ReferenceSourceChip({ source = "Source", href, className = "" }) {
  const sourceClass = source === "Parfumo"
    ? "bg-stone-100 text-stone-700 hover:bg-stone-200"
    : "bg-amber-50 text-amber-800 hover:bg-amber-100";
  const chipClass = `inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${sourceClass} ${className}`;
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={chipClass}>
      {source}
    </a>
  ) : (
    <span className={chipClass}>{source}</span>
  );
}

function BrandChip({ brand, onClick, className = "" }) {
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
      <span className="truncate">{brand}</span>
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

function SelectControl({ variant = "form", className = "", ...props }) {
  const variants = {
    form: "h-9 w-full rounded-lg border border-borderline bg-white px-2.5 text-xs text-ink focus:border-ink focus:outline-none",
    compact: "h-8 rounded-lg border border-borderline bg-white px-2 text-xs text-ink focus:border-ink focus:outline-none",
    unstyled: ""
  };
  return <select {...props} className={`${variants[variant] || ""} ${className}`} />;
}

function ToggleButton({
  active,
  onClick,
  children,
  variant = "pill",
  className = "",
  activeClassName,
  inactiveClassName,
  ...props
}) {
  const variants = {
    pill: {
      base: "rounded-full border px-3 py-1 text-xs transition-colors",
      active: "border-ink bg-ink font-medium text-white",
      inactive: "border-borderline text-mutedink hover:border-ink/40 hover:text-ink"
    },
    segment: {
      base: "h-7 rounded-md px-2.5 text-xs",
      active: "bg-white font-semibold text-ink shadow-sm",
      inactive: "text-mutedink hover:text-ink"
    },
    custom: { base: "", active: "", inactive: "" }
  };
  const style = variants[variant] || variants.pill;
  return (
    <button
      {...props}
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`${style.base} ${active ? activeClassName ?? style.active : inactiveClassName ?? style.inactive} ${className}`}
    >
      {children}
    </button>
  );
}

function ToggleButtonGroup({ children, label, className = "" }) {
  return (
    <div role="group" aria-label={label} className={className}>
      {children}
    </div>
  );
}
