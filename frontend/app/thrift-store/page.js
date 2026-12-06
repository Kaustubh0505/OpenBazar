"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProductCard } from "../components/ProductCard";
import { CatalogLoading, productGrid, StoreState } from "../components/StoreState";
import { selectList, useStoreResource } from "../components/useStoreResource";

function selectThriftItems(data) {
  if (!data?.success) throw new Error("Invalid thrift response");
  return selectList(data.data);
}

export default function ThriftStorePage() {
  const router = useRouter();
  const items = useStoreResource("/api/thrift", selectThriftItems);

  return (
    <div className="storefront flex min-h-screen flex-col bg-[#f7f5f2] text-foreground">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#e6e1d8] pb-4">
          <div>
            <h1 className="market-heading">Thrift Store</h1>
            <p className="mt-1.5 text-sm text-market-muted">Shop pre-loved pieces from the OpenBazar community.</p>
          </div>
          <Link href="/sell-item" className="inline-flex min-h-11 items-center rounded-sm bg-[#6f6451] px-4 text-sm font-medium text-white hover:bg-[#554c3e]">Sell your item</Link>
        </div>

        {items.status === "loading" && <CatalogLoading />}
        {["error", "missing"].includes(items.status) && <StoreState title="Thrift items couldn’t load" action="Retry" onAction={items.retry} />}
        {items.status === "ready" && (items.data.length ? (
          <div className={productGrid}>{items.data.map((product) => <ProductCard key={product._id} product={product} thrift />)}</div>
        ) : (
          <StoreState title="No thrift items available" message="Be the first to list an item." action="List an item" onAction={() => router.push("/sell-item")} />
        ))}
      </main>
      <Footer />
    </div>
  );
}
