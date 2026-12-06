"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { useCart } from "../context/CartContext";

function ProductSearch({ initialQuery, category }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function submit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (category) params.set("category", category);
    router.push(params.size ? "/products?" + params : "/products");
  }

  return (
    <form role="search" onSubmit={submit} className="order-last col-span-2 flex min-w-0 rounded-sm border border-[#d8d2c6] bg-white md:order-none md:col-span-1">
      <input
        aria-label="Search products"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products"
        className="min-h-11 min-w-0 flex-1 px-3 placeholder:text-stone-500"
      />
      <button aria-label="Search" type="submit" className="flex w-11 shrink-0 items-center justify-center border-l border-[#d8d2c6] text-market-muted hover:bg-[#eee9e1]">
        <Search size={18} aria-hidden="true" />
      </button>
    </form>
  );
}

export function Navbar({ query = "", category = null }) {
  const router = useRouter();
  const pathname = usePathname();
  const { getTotalItems, resetCart } = useCart();
  const [open, setOpen] = useState(false);
  const [sessionRole, setSessionRole] = useState(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const menuId = useId();
  const count = getTotalItems();

  useEffect(() => {
    if (!open) return;

    function handleKey(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }

    function handlePointer(event) {
      if (!menu.current?.contains(event.target) && !trigger.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handlePointer);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handlePointer);
    };
  }, [open]);

  function toggleMenu() {
    if (!open) {
      const token = localStorage.getItem("token");
      setSessionRole(token ? localStorage.getItem("role") || "buyer" : null);
    }
    setOpen(!open);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    resetCart();
    setOpen(false);
    setSessionRole(null);
    router.push("/auth/login");
  }

  const itemClass = "block w-full px-4 py-3 text-left text-sm hover:bg-[#f7f5f2]";

  return (
    <header className="storefront sticky top-0 z-40 border-b border-[#e6e1d8] bg-white text-market-ink">
      <nav aria-label="Main navigation" className="relative mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-4 pb-3 pt-2 sm:px-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-8 md:py-4 lg:px-8">
        <Link href="/homePage" className="market-wordmark flex min-h-11 w-fit items-center">
          OpenBazar
        </Link>

        <ProductSearch key={pathname + "|" + query + "|" + category} initialQuery={query} category={category} />

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            ref={trigger}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={toggleMenu}
            className="flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-sm hover:bg-[#eee9e1]"
          >
            {open ? <X size={20} aria-hidden="true" className="md:hidden" /> : <Menu size={20} aria-hidden="true" className="md:hidden" />}
            <User size={20} aria-hidden="true" className="hidden md:block" />
            <span className="hidden md:inline">Account</span>
            <span className="sr-only md:hidden">Menu</span>
          </button>
          {open && (
            <div ref={menu} id={menuId} className="absolute right-4 top-13 z-10 w-56 border border-[#e6e1d8] bg-white shadow-md sm:right-6 md:right-16 md:top-full lg:right-18">
              <Link href="/products" onClick={() => setOpen(false)} className={itemClass}>Shop products</Link>
              <Link href="/thrift-store" onClick={() => setOpen(false)} className={itemClass}>Thrift Store</Link>
              {sessionRole ? (
                <>
                  <Link href="/account/profile" onClick={() => setOpen(false)} className={itemClass}>My profile</Link>
                  {sessionRole === "seller" && <Link href="/seller/dashboard" className={itemClass}>Seller dashboard</Link>}
                  {sessionRole === "admin" && <Link href="/admin/dashboard" className={itemClass}>Admin dashboard</Link>}
                  <button type="button" onClick={logout} className={itemClass + " border-t border-[#e6e1d8]"}>Log out</button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className={itemClass}>Log in</Link>
                  <Link href="/auth/signup" className={itemClass}>Sign up</Link>
                  <Link href="/auth/signup" className={itemClass}>Sell on OpenBazar</Link>
                </>
              )}
            </div>
          )}
          <Link href="/cart" aria-label={"Cart, " + count + (count === 1 ? " item" : " items")} className="relative flex min-h-11 min-w-11 items-center justify-center hover:bg-[#eee9e1]">
            <ShoppingCart size={22} aria-hidden="true" />
            {count > 0 && <span aria-hidden="true" className="absolute right-0 top-0 min-w-5 rounded-full bg-[#6f6451] px-1 text-center text-xs leading-5 text-white">{count}</span>}
          </Link>
        </div>
      </nav>
    </header>
  );
}
