"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { track } from "@/lib/analytics";

const loadPanel = () => import("./chat-panel");

/** The panel (and its fetch/stream logic) loads only when a visitor shows intent to open the assistant. */
const ChatPanel = dynamic(() => loadPanel().then((module) => module.ChatPanel), { ssr: false });

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  };

  return (
    <>
      {open ? null : (
        <button
          ref={launcher}
          type="button"
          aria-haspopup="dialog"
          onPointerEnter={() => void loadPanel()}
          onFocus={() => void loadPanel()}
          onClick={() => {
            setOpen(true);
            track({ name: "chat_open", props: { path: window.location.pathname } });
          }}
          className="group fixed right-4 bottom-4 z-40 flex items-center gap-3 bg-ink py-3 pr-5 pl-4 text-sm font-semibold text-paper transition-colors hover:bg-paper hover:text-ink hover:outline hover:outline-1 hover:outline-ink sm:right-6 sm:bottom-6"
        >
          <span aria-hidden="true" className="bg-signal-gradient block h-5 w-[3px]" />
          Ask VAHelpNow
        </button>
      )}
      {open ? <ChatPanel onClose={close} /> : null}
    </>
  );
}
