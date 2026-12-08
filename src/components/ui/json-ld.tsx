import { serializeJsonLd, type JsonLd } from "@/services/structured-data";

/** Structured data for search engines. A plain <script>, not next/script: JSON-LD is data, not code to run. */
export function JsonLdScript({ data }: { readonly data: JsonLd }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
