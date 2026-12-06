import Link from "next/link";
import { Star } from "lucide-react";
import { AddToCartButton } from "./AddToCartButton";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, thrift = false }) {
  const { _id, image_url, name, price, rating, stock } = product;
  const href = "/product/" + _id;
  const photo = <ProductImage key={image_url} src={image_url} alt={thrift ? name : ""} />;

  const title = <h2 className="line-clamp-2 min-h-10 break-words text-sm font-semibold leading-5">{name}</h2>;

  return (
    <article className="flex min-w-0 flex-col rounded-sm border border-[#e6e1d8] bg-white motion-safe:transition-shadow hover:shadow-sm">
      {thrift ? photo : (
        <Link href={href} className="group block focus-visible:z-10">
          {photo}
          <div className="px-3 pt-3 group-hover:underline sm:px-4 sm:pt-4">{title}</div>
        </Link>
      )}

      <div className={"flex flex-1 flex-col gap-2.5 p-3 sm:p-4" + (thrift ? "" : " pt-2.5 sm:pt-2.5")}>
        {thrift && (
          <>
            <p className="line-clamp-1 text-xs font-medium uppercase tracking-wide text-market-muted">{product.category}</p>
            {title}
          </>
        )}
        {thrift ? (
          <>
            <p className="line-clamp-2 min-h-10 break-words text-sm leading-5 text-market-muted">{product.description}</p>
            <p className="line-clamp-1 text-xs text-market-muted">{product.seller_id?.name ? "Seller " + product.seller_id.name : ""}</p>
          </>
        ) : (
          <div className="flex min-h-5 items-center gap-1.5 text-xs text-market-muted">
            {typeof rating === "number" && <><Star size={14} aria-hidden="true" className="fill-current" /><span aria-label={"Rated " + rating + " out of 5"}>{rating} / 5</span></>}
          </div>
        )}

        <div className="mt-auto pt-0.5">
          <p className="break-words text-base font-semibold tabular-nums">₹{Number(price).toFixed(2)}</p>
          {!thrift && <p className="mt-1 text-xs text-market-muted">{stock > 0 ? stock + " in stock" : "Out of stock"}</p>}
        </div>
        <AddToCartButton product={product} unavailable={!thrift && !(stock > 0)} />
      </div>
    </article>
  );
}
