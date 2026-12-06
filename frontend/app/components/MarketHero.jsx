import Link from "next/link";
import { MarketPhotoSlider } from "./MarketPhotoSlider";

export function MarketHero() {
  return (
    <section aria-labelledby="market-title" className="market-hero">
      <div className="market-story">
        <h1 id="market-title" className="market-title">New pieces.<br />Second lives.</h1>
        <p>Shop the marketplace or find a pre-loved piece in the thrift store.</p>
        <div className="market-actions">
          <Link href="/products">Shop products</Link>
          <Link href="/thrift-store">Explore thrift</Link>
        </div>
      </div>
      <MarketPhotoSlider />
    </section>
  );
}
