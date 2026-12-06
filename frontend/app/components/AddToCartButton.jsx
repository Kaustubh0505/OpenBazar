"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

const labels = {
  idle: "Add to cart",
  pending: "Adding…",
  added: "Added to cart",
  error: "Retry add to cart",
};

export function AddToCartButton({ product, quantity = 1, unavailable = false, primary = false }) {
  const { addToCart } = useCart();
  const [status, setStatus] = useState("idle");
  const busy = useRef(false);

  useEffect(() => {
    if (status !== "added") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 1800);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function add() {
    if (busy.current || unavailable || status === "added") return;
    busy.current = true;
    setStatus("pending");
    try {
      await addToCart(product, quantity);
      setStatus("added");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={add}
        disabled={unavailable}
        aria-disabled={!unavailable && (status === "pending" || status === "added") ? true : undefined}
        aria-busy={status === "pending"}
        className={"flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border px-2 py-2 text-center text-sm font-medium leading-tight motion-safe:transition-colors aria-disabled:cursor-default disabled:cursor-not-allowed " +
          (primary ? "border-[#6f6451] bg-[#6f6451] text-white hover:bg-[#554c3e]" : "border-[#e6e1d8] bg-[#f7f5f2] text-[#171717] hover:bg-[#eee9e1]") +
          " disabled:border-[#e6e1d8] disabled:bg-[#eee9e1] disabled:text-[#6f6451]"}
      >
        <ShoppingBag size={16} aria-hidden="true" className="hidden shrink-0 sm:block" />
        {unavailable ? "Out of stock" : labels[status]}
      </button>
      <span className="sr-only" role="status">
        {status === "added" ? "Added to your cart." : status === "error" ? "Couldn’t add this item. Try again." : ""}
      </span>
    </div>
  );
}
