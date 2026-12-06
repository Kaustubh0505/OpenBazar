"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MarketHero } from "./MarketHero";
import { useRef } from "react";
import { Footer } from "./Footer";
import { HeroSlider } from "./HeroSlider";
import { Navbar } from "./Navbar";
import { OurPolicy } from "./OurPolicy";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductCard";
import { Sidebar } from "./Sidebar";
import { CatalogLoading, productGrid, StoreState } from "./StoreState";
import { selectList, useStoreResource } from "./useStoreResource";

const PAGE_SIZE = 12;

export function Catalog({ home = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = (params.get("search") || "").trim();
  const category = params.get("category") || null;
  const requestedSort = params.get("sort");
  const sort = ["price-asc", "price-desc"].includes(requestedSort) ? requestedSort : "featured";
  const Heading = home ? "h2" : "h1";
  const heading = useRef(null);
  const products = useStoreResource("/api/products", selectList);
  const categories = useStoreResource("/api/categories", selectList);
  const inventory = products.data ?? [];
  const search = query.toLowerCase();
  const matches = inventory.filter((product) => {
    const categoryId = product.category_id?._id ?? product.category_id;
    return (!category || categoryId === category) &&
      (!search || [product.name, product.description].some((text) => text?.toLowerCase().includes(search)));
  });

  if (sort === "price-asc") matches.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") matches.sort((a, b) => b.price - a.price);

  const totalPages = Math.ceil(matches.length / PAGE_SIZE);
  const page = Math.max(1, Math.min(totalPages, Math.floor(Number(params.get("page"))) || 1));
  const start = (page - 1) * PAGE_SIZE;
  const visible = matches.slice(start, start + PAGE_SIZE);

  function navigate(nextCategory, nextPage = 1, nextQuery = query, nextSort = sort) {
    const next = new URLSearchParams();
    if (nextQuery) next.set("search", nextQuery);
    if (nextCategory) next.set("category", nextCategory);
    if (nextSort !== "featured") next.set("sort", nextSort);
    if (nextPage > 1) next.set("page", nextPage);
    router.push(next.size ? pathname + "?" + next : pathname, { scroll: false });
  }

  function changePage(nextPage) {
    navigate(category, nextPage);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="storefront flex min-h-screen flex-col bg-[#f7f5f2] text-foreground">
      <Navbar query={query} category={category} />
      {home && <MarketHero />}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <section aria-labelledby="catalog-heading" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Heading ref={heading} tabIndex={-1} id="catalog-heading" className="market-heading scroll-mt-36">
              {query ? "Search results" : home ? "Shop the marketplace" : "All products"}
            </Heading>
            <Link href="/thrift-store" className="inline-flex min-h-11 items-center text-sm font-semibold text-market-muted underline underline-offset-4">Thrift Store</Link>
          </div>

          <div className="mb-3 flex min-h-11 items-center justify-between gap-3 border-b border-[#e6e1d8] pb-2 sm:mb-5">
            <p role="status" className="min-w-0 break-words text-sm text-market-muted">
              {products.status === "ready" && (matches.length > 0
                ? "Showing " + (start + 1) + "–" + (start + visible.length) + " of " + matches.length + (query ? ' for “' + query + '”' : "")
                : query ? '0 results for “' + query + '”' : "0 products")}
            </p>
            <label className="market-sort">Sort by
              <select value={sort} onChange={(event) => navigate(category, 1, query, event.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </label>
          </div>
          <Sidebar categories={categories} selectedCategory={category} onCategorySelect={navigate} />

          {products.status === "loading" && <CatalogLoading />}
          {["error", "missing"].includes(products.status) && <StoreState title="Products couldn’t load" message="Try loading the catalog again." action="Retry" onAction={products.retry} />}
          {products.status === "ready" && (inventory.length === 0 ? (
            <StoreState title="No products available" message="Check back for new arrivals." />
          ) : matches.length === 0 ? (
            <StoreState title="No matching products" message="Try another search or clear your filters." action="Clear filters" onAction={() => navigate(null, 1, "")} />
          ) : (
            <>
              <div className={productGrid}>{visible.map((product) => <ProductCard key={product._id} product={product} />)}</div>
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={changePage} />
            </>
          ))}
        </section>
      </main>
      {home && <><HeroSlider /><OurPolicy /></>}
      <Footer />
    </div>
  );
}
