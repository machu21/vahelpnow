import { DocumentView } from "@/components/sections/document-view";
import { DOCUMENTS } from "@/content/documents";
import { pageMetadata } from "@/services/content";

const document = DOCUMENTS.editorialPolicy;

export const metadata = pageMetadata({ title: document.title, description: document.summary, path: "/editorial-policy" });

export default function Page() {
  return <DocumentView document={document} />;
}
