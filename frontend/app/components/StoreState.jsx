export function StoreState({ title, message, action, onAction }) {
  return (
    <div className="rounded-sm border border-[#e6e1d8] bg-white px-5 py-10 text-center sm:py-14">
      <h2 className="text-lg font-medium text-foreground">{title}</h2>
      {message && <p className="mt-2 text-sm text-market-muted">{message}</p>}
      {action && (
        <button type="button" onClick={onAction} className="mt-5 min-h-11 rounded-sm bg-[#6f6451] px-5 text-sm font-medium text-white hover:bg-[#554c3e]">
          {action}
        </button>
      )}
    </div>
  );
}

export const productGrid = "grid grid-cols-1 items-stretch gap-3 min-[390px]:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:gap-6 xl:grid-cols-4";

export function CatalogLoading() {
  return (
    <div role="status" className={productGrid}>
      <span className="sr-only">Loading products</span>
      {[1, 2, 3, 4].map((item) => (
        <div key={item} aria-hidden="true" className="rounded-sm border border-[#e6e1d8] bg-white motion-safe:animate-pulse">
          <div className="aspect-square bg-[#eae5dd]" />
          <div className="space-y-3 p-3 sm:p-4">
            <div className="h-4 w-3/4 bg-[#eae5dd]" />
            <div className="h-4 w-1/2 bg-[#eae5dd]" />
            <div className="h-11 bg-[#f1ede7]" />
          </div>
        </div>
      ))}
    </div>
  );
}
