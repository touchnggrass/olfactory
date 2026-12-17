function ReferenceListItem({
  item,
  onEdit,
  onEditImage,
  onRemove,
  onSelectBrand,
  onOpenTarget
}) {
  return (
    <div
      className="relative grid gap-3 px-3 py-3 text-xs sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.65fr)_minmax(0,1.4fr)_7.5rem] sm:items-center sm:px-4"
    >
      <div className="flex min-w-0 items-start gap-3 pr-36 sm:pr-0">
        <span className="flex h-16 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded border border-borderline bg-parchment text-[8px] text-mutedink dark-white-bg">
          <FragranceImage
            src={item.imageUrl}
            name={item.name}
            source={item.source}
            imageClassName="h-full w-full remove-img-bg object-contain p-0.5"
            fallbackClassName="px-1 text-center"
            buttonClassName="h-full w-full"
            onActivate={onEditImage}
          />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-words font-semibold leading-snug text-ink underline-offset-2 hover:underline"
                title={item.name}
              >
                {item.name}
              </a>
            ) : (
              <span className="block break-words font-semibold leading-snug text-ink" title={item.name}>
                {item.name}
              </span>
            )}
          </div>
          {item.brand && (
            <BrandChip
              brand={item.brand}
              onClick={() => onSelectBrand(item.brand)}
              wrap
              className="mt-1 text-[11px]"
            />
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 sm:block">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink sm:hidden">Concentration</span>
        <ConcentrationChip
          concentration={item.concentration}
          className="text-[10px] lowercase"
        />
      </div>
      <div className="flex items-center gap-2 sm:block">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-mutedink sm:hidden">Gender</span>
        <GenderChip gender={item.gender || "Unisex"} variant="text" />
      </div>
      <div className="min-w-0">
        <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-mutedink sm:hidden">
          Families & facets
        </span>
        <ReferenceFacetPills
          item={item}
          onOpenTarget={onOpenTarget}
          removable={false}
          compact
        />
      </div>
      <div className="absolute right-3 top-3 flex gap-1 sm:static sm:justify-end">
        {/*
        {item.url && (
          <ReferenceSourceChip
            source={item.source || "Source"}
            href={item.url}
            className="h-11 w-11 sm:h-9 sm:w-9"
          />
        )}
        */}
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${item.name}`}
          title="Edit reference"
          className="h-11 w-11 rounded-md text-mutedink hover:bg-stone-100 hover:text-ink sm:h-9 sm:w-9"
        >
          <i className="fa-solid fa-pen" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.name}`}
          title="Remove reference"
          className="h-11 w-11 rounded-md text-red-600 hover:bg-red-50 sm:h-9 sm:w-9"
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
