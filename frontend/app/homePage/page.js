import { Suspense } from "react";
import { Catalog } from "../components/Catalog";

export default function HomePage() {
  return <Suspense fallback={<p role="status" className="p-6">Loading the storefront…</p>}><Catalog home /></Suspense>;
}
