import Link from "next/link";

export function Footer() {
  return (
    <footer className="storefront mt-5 border-t border-[#e6e1d8] bg-[#f7f5f2] text-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-x-10 gap-y-4 px-4 py-7 sm:px-6 lg:px-8">
        <div>
          <Link href="/homePage" className="market-wordmark text-market-ink">OpenBazar</Link>
          <p className="mt-2 text-sm text-market-muted">A curated fashion marketplace for new and pre-loved pieces.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 text-sm">
          <Link href="/products" className="inline-flex min-h-11 items-center hover:underline">Shop products</Link>
          <Link href="/thrift-store" className="inline-flex min-h-11 items-center hover:underline">Thrift Store</Link>
          <Link href="/sell-item" className="inline-flex min-h-11 items-center hover:underline">Sell your item</Link>
        </nav>
        <p className="w-full border-t border-[#e6e1d8] pt-4 text-xs text-market-muted">© 2026 OpenBazar</p>
      </div>
    </footer>
  );
}
