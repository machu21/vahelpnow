"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Rating, RateTable } from "@/content/rates/types";
import { track } from "@/lib/analytics";
import { BILATERAL_NOTE, combineRatings, estimateMonthlyPayment, formatUsd, type Household } from "@/services/va-math";

const RATING_OPTIONS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;
const MAX_CONDITIONS = 20;

interface Row {
  readonly id: number;
  readonly rating: number;
}

function Stepper({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-hairline py-3">
      <span id={id} className="text-[0.95rem]">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className="flex items-center">
        <button
          type="button"
          aria-label={`Fewer: ${label}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="h-9 w-9 border border-ink text-lg leading-none hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
        >
          −
        </button>
        <output aria-live="polite" className="w-10 text-center font-mono">
          {value}
        </output>
        <button
          type="button"
          aria-label={`More: ${label}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="h-9 w-9 border border-ink text-lg leading-none hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function DisabilityCalculator({ rates }: { readonly rates: RateTable }) {
  const baseId = useId();
  const nextId = useRef(2);
  const [rows, setRows] = useState<Row[]>([{ id: 1, rating: 50 }]);
  const [household, setHousehold] = useState<Household>({ spouse: false, spouseAidAndAttendance: false, parents: 0, childrenUnder18: 0, childrenInSchool: 0 });

  const combined = useMemo(() => combineRatings(rows.map((row) => row.rating)), [rows]);
  const estimate = useMemo(() => estimateMonthlyPayment(combined.combined as Rating, household, rates), [combined, household, rates]);
  const dependentsApply = combined.combined >= 30;

  const tracked = useRef<string>("");
  useEffect(() => {
    const key = `${combined.combined}:${rows.length}`;
    if (tracked.current === key) return;
    const timer = setTimeout(() => {
      tracked.current = key;
      track({ name: "calculator_complete", props: { combined_rating: combined.combined, conditions: rows.length } });
    }, 1500);
    return () => clearTimeout(timer);
  }, [combined.combined, rows.length]);

  const update = (patch: Partial<Household>) => setHousehold((current) => ({ ...current, ...patch }));
  const ordered = [...rows].map((row) => row.rating).sort((a, b) => b - a);

  return (
    <div className="grid grid-cols-1 gap-px bg-hairline lg:grid-cols-12">
      <form className="bg-paper py-8 lg:col-span-7 lg:pr-12" onSubmit={(event) => event.preventDefault()} aria-label="Your ratings and household">
        <fieldset>
          <legend className="text-xl font-semibold tracking-[-0.02em]">1. Your ratings</legend>
          <p className="mt-1 text-sm text-mute">Add each service-connected condition and its rating from your VA decision letter.</p>
          <ol className="mt-5 border-t border-ink">
            {rows.map((row, index) => {
              const selectId = `${baseId}-rating-${row.id}`;
              return (
                <li key={row.id} className="flex items-center gap-4 border-b border-hairline py-3">
                  <label htmlFor={selectId} className="w-28 shrink-0 text-[0.95rem]">
                    Condition {index + 1}
                  </label>
                  <select
                    id={selectId}
                    value={row.rating}
                    onChange={(event) => setRows((current) => current.map((item) => (item.id === row.id ? { ...item, rating: Number(event.target.value) } : item)))}
                    className="flex-1 border-0 border-b border-ink/30 bg-transparent py-2 font-mono text-lg outline-none focus:border-signal"
                  >
                    {RATING_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}%
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))}
                    disabled={rows.length === 1}
                    aria-label={`Remove condition ${index + 1}`}
                    className="h-9 px-3 font-mono text-xs uppercase tracking-[0.12em] text-mute hover:text-ink disabled:opacity-30"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            onClick={() => {
              const id = nextId.current++;
              setRows((current) => [...current, { id, rating: 10 }]);
            }}
            disabled={rows.length >= MAX_CONDITIONS}
            className="mt-4 border border-ink px-4 py-2.5 text-sm font-semibold hover:bg-ink hover:text-paper disabled:opacity-40"
          >
            + Add a condition
          </button>
        </fieldset>

        <fieldset className="mt-12">
          <legend className="text-xl font-semibold tracking-[-0.02em]">2. Your household</legend>
          <p className="mt-1 text-sm text-mute">
            {dependentsApply ? "Dependents increase payments at combined ratings of 30% and above." : "At 10% and 20%, dependents don't change the payment."}
          </p>
          <div className={`mt-4 ${dependentsApply ? "" : "opacity-50"}`}>
            <label className="flex items-center justify-between gap-4 border-y border-hairline py-3 text-[0.95rem]">
              Married, with a dependent spouse
              <input
                type="checkbox"
                checked={household.spouse}
                disabled={!dependentsApply}
                onChange={(event) => update({ spouse: event.target.checked, spouseAidAndAttendance: event.target.checked && household.spouseAidAndAttendance })}
                className="h-5 w-5 accent-[#b31942]"
              />
            </label>
            {household.spouse ? (
              <label className="flex items-center justify-between gap-4 border-b border-hairline py-3 pl-4 text-[0.95rem]">
                Spouse receives Aid and Attendance
                <input
                  type="checkbox"
                  checked={household.spouseAidAndAttendance}
                  disabled={!dependentsApply}
                  onChange={(event) => update({ spouseAidAndAttendance: event.target.checked })}
                  className="h-5 w-5 accent-[#b31942]"
                />
              </label>
            ) : null}
            <Stepper id={`${baseId}-u18`} label="Children under 18" value={household.childrenUnder18} min={0} max={20} onChange={(value) => update({ childrenUnder18: value })} />
            <Stepper
              id={`${baseId}-school`}
              label="Children 18–23 in school"
              value={household.childrenInSchool}
              min={0}
              max={20}
              onChange={(value) => update({ childrenInSchool: value })}
            />
            <Stepper
              id={`${baseId}-parents`}
              label="Dependent parents"
              value={household.parents}
              min={0}
              max={2}
              onChange={(value) => update({ parents: Math.min(2, Math.max(0, value)) as 0 | 1 | 2 })}
            />
          </div>
        </fieldset>
      </form>

      <section aria-label="Your estimate" aria-live="polite" className="bg-ink px-6 py-8 text-paper lg:col-span-5 lg:px-10">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-paper/50">Combined rating</p>
        <p className="mt-2 font-mono text-6xl tracking-[-0.05em] text-star" data-testid="combined-rating">
          {combined.combined}%
        </p>
        <p className="mt-2 text-sm text-paper/70">
          {ordered.length > 1 ? `${ordered.join("% + ")}% combine to ${combined.exact}, which rounds to ${combined.combined}%.` : "One condition: no combining needed."}
        </p>

        <p className="mt-10 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-paper/50">Estimated monthly payment</p>
        <p className="mt-2 font-mono text-5xl tracking-[-0.04em]" data-testid="monthly-payment">
          {formatUsd(estimate.monthly)}
        </p>
        <p className="mt-1 text-sm text-paper/70">About {formatUsd(estimate.monthly * 12, { cents: false })} a year.</p>

        {estimate.lines.length ? (
          <dl className="mt-8 divide-y divide-hairline-dark border-y border-hairline-dark text-sm">
            {estimate.lines.map((line) => (
              <div key={line.label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-paper/80">{line.label}</dt>
                <dd className="font-mono">{formatUsd(line.amount)}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <ul className="mt-6 space-y-2 text-xs leading-relaxed text-paper/60">
          {[...estimate.notes, BILATERAL_NOTE].map((note) => (
            <li key={note}>{note}</li>
          ))}
          <li>
            Uses VA rates effective {new Date(`${rates.effectiveDate}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}.{" "}
            <a href={rates.sourceUrl} className="underline">
              Source: VA.gov
            </a>
            . An estimate only: VA decides your rating and payment.
          </li>
        </ul>

        <Link href="/free-help" data-track-location="calculator" data-track-label="free-help" className="link-reveal mt-8 inline-block text-sm font-semibold text-star">
          Think your rating is wrong? Get free accredited help →
        </Link>
      </section>
    </div>
  );
}
