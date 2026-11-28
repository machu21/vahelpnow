import { DocumentView } from "@/components/sections/document-view";
import { DOCUMENTS } from "@/content/documents";
import { pageMetadata } from "@/services/content";

const document = DOCUMENTS.terms;

export const metadata = pageMetadata({ title: document.title, description: document.summary, path: "/terms" });

export default function Page() {
  return <DocumentView document={document} />;
}
