import { Fragment } from "react";
import { TextLink } from "@/components/ui/button";
import { isListedPath } from "@/services/content";
import type { GuideSection, GuideTable } from "@/types/domain";

const BODY = "text-[1.0625rem] text-ink-soft";
const LABEL = "font-mono text-[0.7rem] uppercase tracking-[0.1em] text-mute";

/** Phones get one block per row, so no table is wider than the screen; from `md` it is a real table. */
function ComparisonTable({ table }: { readonly table: GuideTable }) {
  const [rowLabel, ...labels] = table.columns;
  return (
    <div className="mt-6">
      <div className="md:hidden">
        <p className="border-b border-ink pb-2 text-sm text-mute">{table.caption}</p>
        {table.rows.map(([name, ...cells]) => (
          <div key={name} className="border-b border-hairline py-4">
            <p className={LABEL}>{rowLabel}</p>
            <p className="font-semibold">{name}</p>
            <dl className="mt-2 space-y-2">
              {cells.map((cell, index) => (
                <div key={labels[index]}>
                  <dt className={LABEL}>{labels[index]}</dt>
                  <dd className="text-ink-soft">{cell}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <table className="hidden w-full border-collapse text-left text-[0.95rem] md:table">
        <caption className="pb-3 text-left text-sm text-mute">{table.caption}</caption>
        <thead>
          <tr className={`border-b border-ink ${LABEL}`}>
            {table.columns.map((column) => (
              <th key={column} scope="col" className="py-3 pr-5 align-bottom font-normal">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([name, ...cells]) => (
            <tr key={name} className="border-b border-hairline align-top">
              <th scope="row" className="py-3 pr-5 font-semibold">
                {name}
              </th>
              {cells.map((cell, index) => (
                <td key={labels[index]} className="py-3 pr-5 text-ink-soft">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One section of a hub or guide. Order of the blocks is documented on `GuideSection`. */
export function GuideSectionBlock({ id, section }: { readonly id: string; readonly section: GuideSection }) {
  const links = (section.links ?? []).filter((link) => isListedPath(link.href));
  return (
    <section id={id} className="scroll-mt-24 border-t border-hairline pt-8 pb-10">
      <h2 className="text-2xl font-semibold tracking-[-0.025em] md:text-3xl">{section.heading}</h2>
      {section.paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-5 text-[1.125rem] leading-[1.7] text-ink-soft">
          {paragraph}
        </p>
      ))}
      {section.steps ? (
        <ol className="mt-6 space-y-5">
          {section.steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span aria-hidden="true" className="text-display w-8 shrink-0 text-3xl text-signal">
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className={`mt-1 ${BODY}`}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {section.bullets ? (
        <ul className="mt-5 space-y-2">
          {section.bullets.map((bullet) => (
            <li key={bullet} className={`flex gap-3 ${BODY}`}>
              <span aria-hidden="true" className="bg-signal-gradient mt-3 block h-[2px] w-3 shrink-0" />
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
      {section.table ? <ComparisonTable table={section.table} /> : null}
      {section.example ? (
        <aside aria-label={`Example: ${section.example.title}`} className="mt-7 border-l-4 border-ink bg-stone px-5 py-5">
          <p className="font-semibold">Example: {section.example.title}</p>
          {section.example.paragraphs.map((paragraph) => (
            <p key={paragraph} className={`mt-3 ${BODY}`}>
              {paragraph}
            </p>
          ))}
        </aside>
      ) : null}
      {section.note ? <p className={`mt-6 ${BODY}`}>{section.note}</p> : null}
      {links.length ? (
        <ul className="mt-6 space-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <TextLink href={link.href}>{link.label}</TextLink>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-6 text-sm text-mute">
        {section.sources.length > 1 ? "Sources" : "Source"}:{" "}
        {section.sources.map((source, index) => (
          <Fragment key={source.url}>
            {index ? "; " : ""}
            <a href={source.url} rel="noopener" className="underline hover:text-ink">
              {source.title}
            </a>
          </Fragment>
        ))}
        .
      </p>
    </section>
  );
}
