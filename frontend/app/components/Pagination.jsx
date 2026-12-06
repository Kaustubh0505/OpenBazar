import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages < 2) return null;

  const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const control = "flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#d8d2c6] px-2 text-sm hover:border-[#6f6451] disabled:cursor-not-allowed disabled:opacity-45";

  return (
    <nav aria-label="Product pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button aria-label="Previous page" type="button" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)} className={control}>
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <span className="px-2 text-sm sm:hidden">Page {currentPage} of {totalPages}</span>
      <div className="hidden items-center gap-2 sm:flex">
        {pages.map((page, index) => (
          <div key={page} className="flex items-center gap-2">
            {index > 0 && page > pages[index - 1] + 1 && <span aria-hidden="true">…</span>}
            <button type="button" aria-label={"Page " + page} aria-current={page === currentPage ? "page" : undefined} onClick={() => onPageChange(page)} className={control + (page === currentPage ? " bg-[#6f6451] text-white" : "")}>
              {page}
            </button>
          </div>
        ))}
      </div>
      <button aria-label="Next page" type="button" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)} className={control}>
        <ChevronRight size={19} aria-hidden="true" />
      </button>
    </nav>
  );
}
