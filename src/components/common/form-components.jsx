const { useState, useRef, useEffect } = React;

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
  inputClassName = "control-input h-10 w-full rounded-lg border border-borderline bg-white text-sm text-ink placeholder:text-stone-400",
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
        className={`${leadingColor ? "pl-5.5 pr-2" : "px-2"} ${inputClassName} search-input`}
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

function TogglePill({ label, count, active, onClick, title, style, className = "" }) {
  return (
    <ToggleButton
      onClick={onClick}
      title={title}
      active={active}
      variant="custom"
      className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${className}`}
      activeClassName={style ? "" : "border-ink bg-ink text-white"}
      inactiveClassName={style ? "" : "border-borderline text-mutedink hover:border-ink/40 hover:text-ink"}
      style={style}
    >
      {label}
      {count !== undefined && <span className="ml-1 opacity-50">{count}</span>}
    </ToggleButton>
  );
}

function ToggleButtonGroup({ children, label, className = "" }) {
  return (
    <div role="group" aria-label={label} className={className}>
      {children}
    </div>
  );
}

function ColorSelect({ value, onChange, options, allLabel, ariaLabel, searchable = false, searchPlaceholder = "Search options…" }) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef(null);
  const selected = options.find(opt => opt.value === value) || null;
  const matchingOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSearchQuery("");
      }
    };
    const onKeyDown = e => {
      if (e.key === "Escape") {
        setOpen(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative mt-1">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (open) setSearchQuery("");
          setOpen(prev => !prev);
        }}
        className="flex h-10 w-full items-center gap-2 rounded-lg border border-borderline bg-white px-2.5 text-left text-xs text-ink hover:border-ink/40 focus:border-ink focus:outline-none"
      >
        {selected?.color && (
          <span
            className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
            style={{ backgroundColor: selected.color }}
          />
        )}
        <span className="min-w-0 flex-1 truncate">
          {selected ? selected.label : allLabel}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5 flex-shrink-0 text-mutedink"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 rounded-lg border border-borderline bg-white p-1 shadow-lg">
          {searchable && (
            <input
              type="search"
              aria-label={`Search ${ariaLabel.toLowerCase()}`}
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="search-input mb-1 h-10 w-full rounded-lg border border-borderline px-2 text-sm text-ink placeholder:text-stone-400 focus:border-ink focus:outline-none"
            />
          )}
          <div role="listbox" aria-label={ariaLabel} className="max-h-64 overflow-y-auto">
            <button
              type="button"
              role="option"
              aria-selected={value === "all"}
              onClick={() => {
                onChange("all");
                setOpen(false);
                setSearchQuery("");
              }}
              className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${value === "all" ? "bg-parchment font-semibold text-ink" : "text-mutedink hover:bg-parchment/70 hover:text-ink"
                }`}
            >
              <span className="min-w-0 flex-1 truncate">{allLabel}</span>
              {value === "all" && <i className="fa-solid fa-check text-[10px]" />}
            </button>
            {matchingOptions.map(opt => {
              const isSelected = value === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setSearchQuery("");
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${isSelected ? "bg-parchment font-semibold text-ink" : "text-ink hover:bg-parchment/70"
                    }`}
                >
                  {opt.color && (
                    <span
                      className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: opt.color }}
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate">{opt.label}</span>
                  {isSelected && <i className="fa-solid fa-check text-[10px]" />}
                </button>
              );
            })}
            {searchable && matchingOptions.length === 0 && (
              <p className="px-2.5 py-2 text-[10px] text-mutedink">No matching options</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MultiSelectDropdown({
  value,
  onChange,
  options,
  allLabel,
  ariaLabel,
  selectedLabel = "option",
  displaySelectedValues = false,
  emptySelectionMeansAll = false,
  showAllOption = true,
  searchable = true,
  searchPlaceholder = "Search options…",
  emptyMessage = "No matching options"
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const selectedValues = Array.isArray(value) ? value : [];
  const effectiveSelectedValues = emptySelectionMeansAll && selectedValues.length === 0
    ? options.map(option => option.value)
    : selectedValues;
  const matchingOptions = searchable
    ? options.filter(option =>
      option.label.toLowerCase().includes(query.trim().toLowerCase())
    )
    : options;
  const selectedNames = options
    .filter(option => effectiveSelectedValues.includes(option.value))
    .map(option => option.label)
    .join(", ");

  useEffect(() => {
    if (!open) return;
    const onPointerDown = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    const onKeyDown = e => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative mt-1">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(prev => !prev)}
        title={displaySelectedValues ? selectedNames || allLabel : undefined}
        className={`flex ${displaySelectedValues ? "min-h-10 py-1.5" : "h-10"} w-full items-center gap-2 rounded-lg border border-borderline bg-white px-2.5 text-left text-xs text-ink hover:border-ink/40 focus:border-ink focus:outline-none`}
      >
        <span className={`min-w-0 flex-1 ${displaySelectedValues ? "whitespace-normal break-words leading-tight" : "truncate"}`}>
          {displaySelectedValues
            ? selectedNames || allLabel
            : selectedValues.length === 0
              ? allLabel
              : `${selectedValues.length} ${selectedLabel}${selectedValues.length === 1 ? "" : "s"} selected`}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5 flex-shrink-0 text-mutedink"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 rounded-lg border border-borderline bg-white p-1 shadow-lg">
          {searchable && (
            <input
              type="search"
              aria-label={`Search ${ariaLabel.toLowerCase()}`}
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="search-input mb-1 h-10 w-full rounded-lg border border-borderline px-2 text-sm text-ink placeholder:text-stone-400 focus:border-ink focus:outline-none"
            />
          )}
          <div role="listbox" aria-label={ariaLabel} aria-multiselectable="true" className="max-h-56 overflow-y-auto">
            {showAllOption && (
              <button
                type="button"
                role="option"
                aria-selected={selectedValues.length === 0}
                onClick={() => onChange([])}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${selectedValues.length === 0 ? "bg-parchment font-semibold text-ink" : "text-mutedink hover:bg-parchment/70 hover:text-ink"}`}
              >
                <span className="min-w-0 flex-1 truncate">{allLabel}</span>
                {selectedValues.length === 0 && <i className="fa-solid fa-check text-[10px]" />}
              </button>
            )}
            {matchingOptions.map(option => {
              const isSelected = effectiveSelectedValues.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    const nextValues = isSelected
                      ? effectiveSelectedValues.filter(selected => selected !== option.value)
                      : [...effectiveSelectedValues, option.value];
                    onChange(
                      emptySelectionMeansAll && nextValues.length === options.length
                        ? []
                        : nextValues
                    );
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${isSelected ? "bg-parchment font-semibold text-ink" : "text-ink hover:bg-parchment/70"}`}
                >
                  {option.color && (
                    <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: option.color }} />
                  )}
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {isSelected && <i className="fa-solid fa-check text-[10px]" />}
                </button>
              );
            })}
            {matchingOptions.length === 0 && (
              <p className="px-2.5 py-2 text-[10px] text-mutedink">{emptyMessage}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
