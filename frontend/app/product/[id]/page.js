"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Minus, Plus, Star } from "lucide-react";
import { useState } from "react";
import { AddToCartButton } from "../../components/AddToCartButton";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { ProductImage } from "../../components/ProductImage";
import { StoreState } from "../../components/StoreState";
import { useStoreResource } from "../../components/useStoreResource";

function selectProduct(data) {
  if (!data?._id || typeof data.price !== "number") throw new Error("Invalid product response");
  return data;
}

function ProductDetails({ product }) {
  const { category_id, description, image_url, name, price, rating, stock } = product;
  const [quantity, setQuantity] = useState(1);
  const available = stock > 0;
  const category = category_id?.name;
  const stepper = "flex size-11 items-center justify-center rounded-sm border border-[#d8d2c6] text-market-muted hover:bg-[#f7f5f2] disabled:cursor-not-allowed disabled:opacity-45";

  return (
    <article className="grid min-w-0 items-start gap-5 rounded-sm border border-[#e6e1d8] bg-white p-4 sm:gap-8 sm:p-6 md:grid-cols-2 lg:gap-12 lg:p-8">
      <ProductImage key={image_url} src={image_url} alt={name} eager />
      <div className="min-w-0">
        {category && <p className="mb-2 text-xs font-medium uppercase tracking-wide text-market-muted">{category}</p>}
        <h1 className="market-heading break-words">{name}</h1>
        {typeof rating === "number" && (
          <p className="mt-3 flex items-center gap-2 text-sm text-market-muted">
            <Star size={16} aria-hidden="true" className="fill-current" /> <span>{rating} / 5</span>
          </p>
        )}
        <div className="mb-6 mt-5 space-y-4 border-y border-[#e6e1d8] py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="break-words text-2xl font-semibold tabular-nums">₹{price.toFixed(2)}</p>
            <p className="text-sm text-market-muted">{available ? stock + " in stock" : "Out of stock"}</p>
          </div>
          {available && (
            <div role="group" aria-labelledby="quantity-label" className="flex flex-wrap items-center justify-between gap-3">
              <span id="quantity-label" className="text-sm font-medium">Quantity</span>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className={stepper}><Minus size={17} aria-hidden="true" /></button>
                <output aria-label="Quantity" className="min-w-8 text-center tabular-nums">{quantity}</output>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= stock} onClick={() => setQuantity(quantity + 1)} className={stepper}><Plus size={17} aria-hidden="true" /></button>
              </div>
            </div>
          )}
          <AddToCartButton product={product} quantity={quantity} unavailable={!available} primary />
        </div>
        {description && <><h2 className="mb-2 font-medium">Description</h2><p className="break-words text-sm leading-relaxed text-market-muted">{description}</p></>}
      </div>
    </article>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const product = useStoreResource("/api/products/" + encodeURIComponent(id), selectProduct);

  return (
    <div className="storefront flex min-h-screen flex-col bg-[#f7f5f2] text-foreground">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <Link href="/products" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-market-muted hover:underline"><ArrowLeft size={17} aria-hidden="true" /> Back to products</Link>
        {product.status === "loading" && <p role="status" className="py-12 text-center text-market-muted">Loading product…</p>}
        {product.status === "missing" && <StoreState title="Product not found" message="This product is no longer available." />}
        {product.status === "error" && <StoreState title="Product couldn’t load" action="Retry" onAction={product.retry} />}
        {product.status === "ready" && <ProductDetails key={product.data._id} product={product.data} />}
      </main>
      <Footer />
    </div>
  );
}
