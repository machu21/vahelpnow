"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import type { FinderRow, RepresentativeKind } from "@/types/accreditation";

type Filter = "all" | "free" | "paid";

const FILTERS: readonly { readonly value: Filter; readonly label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "free", label: "Free: VSO representatives" },
  { value: "paid", label: "Attorneys and claims agents" },
];

const KIND_LABEL: Readonly<Record<RepresentativeKind, string>> = {
  vso: "VSO representative · free",
  attorney: "Attorney · may charge fees",
  agent: "Claims agent · may charge fees",
};

const PAGE_SIZE = 25;

const sharedPrefix = (a: string, b: string) => {
  let length = 0;
  while (length < a.length && length < b.length && a[length] === b[length]) length += 1;
  return length;
};

const formatSince = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/**
 * Filters one state's listings in the browser: by name, city or organisation, or by ZIP code
 * (same ZIP first, then nearby codes that share the first three digits).
 */
export function RepresentativeFinder({
  rows,
  organizationNames,
  stateName,
}: {
  readonly rows: readonly FinderRow[];
  readonly organizationNames: Readonly<Record<string, string>>;
  readonly stateName: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);
  const inputId = useId();
  const statusId = useId();

  const matches = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();
    const byKind = rows.filter((row) => filter === "all" || (filter === "free" ? row.kind === "vso" : row.kind !== "vso"));
    if (!term) return byKind;
    if (/^\d{3,5}$/.test(term)) {
      const needed = Math.min(term.length, 3);
      return byKind
        .map((row) => ({ row, score: row.zip ? sharedPrefix(row.zip, term) : 0 }))
        .filter((entry) => entry.score >= needed)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.row);
    }
    return byKind.filter((row) => {
      if (row.name.toLowerCase().includes(term) || row.city?.toLowerCase().includes(term)) return true;
      return row.orgs.some((poa) => organizationNames[poa]?.toLowerCase().includes(term));
    });
  }, [rows, filter, deferredQuery, organizationNames]);

  const shown = matches.slice(0, visible);

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 border-y border-ink py-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label htmlFor={inputId} className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">
            Name, city, organization or ZIP
          </label>
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="e.g. 32801 or Orlando"
            autoComplete="off"
            aria-describedby={statusId}
            className="mt-2 w-full border-0 border-b border-ink/30 bg-transparent py-2 text-lg outline-none placeholder:text-mute focus:border-signal"
          />
        </div>
        <fieldset className="md:col-span-7">
          <legend className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">Show</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {FILTERS.map((option) => (
              <label
                key={option.value}
                className={`cursor-pointer border px-3 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal ${
                  filter === option.value ? "border-ink bg-ink text-paper" : "border-ink/30 text-ink hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name="representative-filter"
                  value={option.value}
                  checked={filter === option.value}
                  onChange={() => {
                    setFilter(option.value);
                    setVisible(PAGE_SIZE);
                  }}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <p id={statusId} role="status" className="mt-6 text-sm text-ink-soft" data-testid="finder-status">
        {matches.length === 0
          ? `No listings in ${stateName} match. Try a city name or the first three digits of your ZIP code.`
          : `Showing ${shown.length.toLocaleString("en-US")} of ${matches.length.toLocaleString("en-US")} ${matches.length === 1 ? "listing" : "listings"} in ${stateName}.`}
      </p>

      <ul className="mt-4 divide-y divide-hairline border-b border-hairline" data-testid="finder-results">
        {shown.map((row) => (
          <li key={row.key} className="grid grid-cols-1 gap-x-6 gap-y-2 py-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="text-lg font-semibold tracking-[-0.01em]">{row.name}</p>
              <p className={`mt-1 font-mono text-[0.7rem] uppercase tracking-[0.1em] ${row.kind === "vso" ? "text-signal" : "text-mute"}`}>{KIND_LABEL[row.kind]}</p>
              {row.orgs.length ? (
                <p className="mt-2 text-sm text-ink-soft">
                  Through {row.orgs.map((poa) => organizationNames[poa] ?? `organization ${poa}`).join(", ")}
                </p>
              ) : null}
            </div>
            <div className="text-sm text-ink-soft md:col-span-4">
              <p>{[row.city, row.zip].filter(Boolean).join(" ") || "Location not listed"}</p>
              {row.since ? <p className="mt-1">Accredited since {formatSince(row.since)}</p> : null}
              <p className="mt-1 font-mono text-xs text-mute">VA registration {row.id}</p>
            </div>
            <div className="md:col-span-3 md:text-right">
              {row.phone ? (
                <a href={`tel:${row.phone.replace(/[^\d+]/g, "")}`} className="font-mono text-[0.95rem] font-semibold underline decoration-signal decoration-2 underline-offset-4">
                  {row.phone}
                </a>
              ) : (
                <span className="text-sm text-mute">No phone listed</span>
              )}
            </div>
          </li>
        ))}
      </ul>

      {matches.length > shown.length ? (
        <button
          type="button"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
          className="mt-6 border border-ink px-5 py-3 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper"
        >
          Show {Math.min(PAGE_SIZE, matches.length - shown.length)} more
        </button>
      ) : null}
    </div>
  );
}
