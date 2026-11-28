import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Renders a small, safe subset of markdown from the assistant: paragraphs, "- " bullet lists,
 * **bold** and [text](/internal-path) links. Everything is React text; no HTML is ever injected,
 * and links that are not same-site relative paths render as plain text.
 */
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

export function isInternalPath(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//") && !href.includes("\\");
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={key}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label = "", href = ""] = link;
      return isInternalPath(href) ? (
        <Link key={key} href={href} className="font-semibold underline decoration-signal decoration-2 underline-offset-2 hover:text-ink">
          {label}
        </Link>
      ) : (
        <span key={key}>{label}</span>
      );
    }
    return part;
  });
}

export function ChatMessageBody({ content }: { readonly content: string }) {
  const blocks = content.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n");
        const key = `b${blockIndex}`;
        if (lines.every((line) => /^\s*[-*] /.test(line))) {
          return (
            <ul key={key} className="mt-2 space-y-1 first:mt-0">
              {lines.map((line, lineIndex) => (
                <li key={`${key}-${lineIndex}`} className="flex gap-2">
                  <span aria-hidden="true" className="bg-signal-gradient mt-[0.6em] block h-[2px] w-2.5 shrink-0" />
                  <span>{renderInline(line.replace(/^\s*[-*] /, ""), `${key}-${lineIndex}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={key} className="mt-2 first:mt-0">
            {renderInline(lines.join(" "), key)}
          </p>
        );
      })}
    </>
  );
}

const PRIMARY_LINKS = [
  { prefix: "/free-help", label: "Get free accredited help" },
  { prefix: "/tools/va-disability-calculator", label: "Open the disability calculator" },
] as const;

/** The main next step the assistant suggested (free help first), so the panel can show a primary button. */
export function findPrimaryLink(content: string): { readonly href: string; readonly label: string } | null {
  const hrefs = [...content.matchAll(/\]\((\/[^)\s]*)\)/g)].map((match) => match[1] ?? "").filter(isInternalPath);
  for (const link of PRIMARY_LINKS) {
    const href = hrefs.find((candidate) => candidate === link.prefix || candidate.startsWith(`${link.prefix}?`) || candidate.startsWith(`${link.prefix}#`));
    if (href) return { href, label: link.label };
  }
  return null;
}
