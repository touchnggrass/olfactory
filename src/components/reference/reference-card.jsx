function ReferenceCard({
  item,
  onEdit,
  onRemove,
  onSelectBrand,
  onOpenTarget,
  onUpdateReference
}) {
  const notes = item.notes || {};
  const hasNotes = ["top", "heart", "base", "all"].some(
    tier => (notes[tier] || []).length > 0
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-borderline bg-white shadow-sm">
      <div className="flex items-start gap-3 p-4">
        <div className="flex h-24 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-borderline bg-parchment dark-white-bg">
          <FragranceImage
            src={item.imageUrl}
            name={item.name}
            source={item.source}
            imageClassName="h-full w-full object-contain remove-img-bg p-1"
            onActivate={onEdit}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="whitespace-normal break-words text-sm font-semibold leading-snug text-ink" title={item.name}>
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-2 hover:underline"
                    >
                      {item.name}
                    </a>
                  ) : item.name}
                </h3>
                <ConcentrationChip concentration={item.concentration} className="text-xs lowercase" />
              </div>
              {item.brand && (
                <BrandChip
                  brand={item.brand}
                  onClick={() => onSelectBrand(item.brand)}
                  wrap
                  className="mt-1"
                />
              )}
            </div>
            <div className="flex flex-shrink-0 items-center gap-1">
              {/*
              {item.url && (
                <ReferenceSourceChip
                  source={item.source || "Source"}
                  href={item.url}
                />
              )}
              */}
              <button
                type="button"
                onClick={onEdit}
                aria-label={`Edit ${item.name}`}
                title="Edit"
                className="rounded-md px-2 py-1 text-[10px] text-mutedink hover:bg-stone-100 hover:text-ink"
              >
                <i className="fa-solid fa-pen" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${item.name}`}
                title="Remove"
                className="rounded-md px-2 py-1 text-[10px] text-red-600 hover:bg-red-50"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <GenderChip gender={item.gender || "Unisex"} className="text-xs" />
          </div>
        </div>
      </div>
      <div className="space-y-3 border-t border-borderline px-4 py-3">
        {hasNotes && (
          <section>
            <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-mutedink">
              Notes
            </h4>
            <NoteList
              notes={notes}
              mode="combined"
              limit={8}
              className="flex flex-wrap gap-1 text-[10px]"
            />
          </section>
        )}
        <section className={hasNotes ? "border-t border-borderline pt-3" : ""}>
          <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-mutedink">
            Families & facets
          </h4>
          <ReferenceFacetPills
            item={item}
            onOpenTarget={onOpenTarget}
            onUpdateReference={onUpdateReference}
          />
        </section>
      </div>
    </article>
  );
}
