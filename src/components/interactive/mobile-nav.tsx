"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { PRIMARY_NAV } from "@/content/navigation";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-3 font-mono text-xs uppercase tracking-[0.14em]"
      >
        {open ? "Close" : "Menu"}
        <span aria-hidden="true" className="relative block h-3 w-5">
          <span className={`absolute left-0 h-[1.5px] w-5 bg-ink transition-transform ${open ? "top-1.5 rotate-45" : "top-0"}`} />
          <span className={`absolute left-0 h-[1.5px] w-5 bg-ink transition-transform ${open ? "top-1.5 -rotate-45" : "top-2.5"}`} />
        </span>
      </button>
      <nav
        id={panelId}
        aria-label="Mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 h-[100dvh] overflow-y-auto border-t border-hairline bg-paper px-5 pb-10 sm:px-8"
      >
        <ul>
          {PRIMARY_NAV.map((item) => (
            <li key={item.href} className="border-b border-hairline">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-5 text-2xl font-semibold tracking-[-0.03em]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/tools/va-disability-calculator"
          onClick={() => setOpen(false)}
          className="bg-signal-gradient mt-8 flex justify-between px-5 py-4 font-semibold text-paper"
        >
          Calculate your rating <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </div>
  );
}
