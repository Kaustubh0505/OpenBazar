import { StoreState } from "./StoreState";

export function Sidebar({ categories, selectedCategory, onCategorySelect }) {
  if (categories.status === "loading") return <p role="status" className="text-sm text-market-muted">Loading categories…</p>;
  if (categories.status !== "ready") return <StoreState title="Categories unavailable" action="Retry" onAction={categories.retry} />;

  const options = [{ _id: null, name: "All products" }, ...categories.data];

  return (
    <ul aria-label="Filter by category" className="market-categories">
      {options.map(({ _id, name }) => (
        <li key={_id ?? "all"}>
          <button
            type="button"
            aria-pressed={selectedCategory === _id}
            onClick={() => onCategorySelect(_id)}
          >
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}
