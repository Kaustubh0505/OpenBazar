import { Suspense } from "react";
import { Catalog } from "../components/Catalog";

export default function ProductsPage() {
  return <Suspense fallback={<p role="status" className="p-6">Loading the catalog…</p>}><Catalog /></Suspense>;
}
