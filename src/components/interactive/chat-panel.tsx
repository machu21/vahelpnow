"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Arrow } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { CHAT_LIMITS } from "@/lib/schemas";
import { CRISIS_LINE } from "@/content/site";
import { CRISIS_REPLY, detectCrisis } from "@/lib/chat/crisis";
import { ChatMessageBody, findPrimaryLink } from "./chat-message";

interface Turn {
  readonly role: "user" | "assistant";
  readonly content: string;
}

interface Notice {
  readonly message: string;
  readonly retryAt?: number;
}

const STORAGE_KEY = "vhn-chat-history";
const SEND_COOLDOWN_MS = 1000;
const SUGGESTIONS = ["What is the rate for 70% with a spouse?", "How does VA combine ratings?", "Where can I get free help filing?"] as const;

function loadHistory(): Turn[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (turn): turn is Turn =>
        typeof turn === "object" && turn !== null && (turn.role === "user" || turn.role === "assistant") && typeof turn.content === "string",
    );
  } catch {
    return [];
  }
}

/** Last N turns, starting with a visitor message, as the API requires. */
function historyForRequest(turns: readonly Turn[]): Turn[] {
  const recent = turns.filter((turn) => turn.content.trim()).slice(-CHAT_LIMITS.maxMessages);
  const start = recent.findIndex((turn) => turn.role === "user");
  return start < 0 ? [] : recent.slice(start);
}

export function ChatPanel({ onClose }: { readonly onClose: () => void }) {
  const titleId = useId();
  const inputId = useId();
  const [turns, setTurns] = useState<Turn[]>(loadHistory);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const openedAt = useRef(performance.now());
  const lastSentAt = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(turns.slice(-40)));
    } catch {
      // Storage can be unavailable (private mode); history then lasts only while the panel is open.
    }
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns]);

  const send = useCallback(
    async (text: string, suggested: boolean) => {
      const content = text.trim().slice(0, CHAT_LIMITS.maxUserChars);
      if (!content || streaming) return;
      if (notice?.retryAt && Date.now() < notice.retryAt) return;
      const sinceLast = Date.now() - lastSentAt.current;
      if (sinceLast < SEND_COOLDOWN_MS) return;
      lastSentAt.current = Date.now();

      // Crisis language: answer locally with the crisis line. No request, no model, no delay.
      if (detectCrisis(content)) {
        setTurns([...turns, { role: "user", content }, { role: "assistant", content: CRISIS_REPLY }]);
        setInput("");
        setAnnouncement("Crisis resources shown.");
        track({ name: "crisis_resource_shown", props: { source: "chat-client" } });
        return;
      }

      const withUser = [...historyForRequest(turns), { role: "user" as const, content }];
      setTurns([...turns, { role: "user", content }, { role: "assistant", content: "" }]);
      setInput("");
      setNotice(null);
      setStreaming(true);
      track({ name: "chat_message_sent", props: { turn: withUser.filter((turn) => turn.role === "user").length, suggested } });

      const controller = new AbortController();
      abortRef.current = controller;
      const rollback = (message: Notice) => {
        setTurns((current) => current.slice(0, -2));
        setInput(content);
        setNotice(message);
      };

      try {
        // The server rejects a first message sent within 1.5 s of opening (a bot signal); people who click a
        // suggestion that quickly just wait the remaining moment here.
        const wait = CHAT_LIMITS.minFirstMessageDelayMs - (performance.now() - openedAt.current);
        if (withUser.length === 1 && wait > 0) await new Promise((resolve) => setTimeout(resolve, wait + 50));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            messages: withUser,
            website: honeypot.current?.value ?? "",
            elapsedMs: Math.round(performance.now() - openedAt.current),
          }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          const error: unknown = await response.json().catch(() => null);
          const code = typeof error === "object" && error && "code" in error && typeof error.code === "string" ? error.code : "error";
          const message =
            typeof error === "object" && error && "message" in error && typeof error.message === "string"
              ? error.message
              : "Something went wrong. Try again, or see Free help.";
          const retry = Number(response.headers.get("retry-after") ?? 0);
          track({ name: "chat_limited", props: { code } });
          rollback({ message, retryAt: retry > 0 ? Date.now() + retry * 1000 : undefined });
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          setTurns((current) => [...current.slice(0, -1), { role: "assistant", content: reply }]);
        }
        reply += decoder.decode();
        setTurns((current) => [...current.slice(0, -1), { role: "assistant", content: reply || "No reply. Try again, or see Free help." }]);
        setAnnouncement("Reply received.");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        rollback({ message: "Connection lost. Check your connection and send again." });
      } finally {
        setStreaming(false);
        abortRef.current = null;
        inputRef.current?.focus();
      }
    },
    [notice, streaming, turns],
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(input, false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send(input, false);
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setTurns([]);
    setNotice(null);
    setAnnouncement("Conversation cleared.");
    inputRef.current?.focus();
  };

  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="fixed inset-0 z-[60] flex flex-col bg-paper sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(640px,calc(100dvh-3rem))] sm:w-[420px] sm:border sm:border-ink"
    >
      <header className="flex items-start justify-between border-b border-hairline px-5 py-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute">
            <span aria-hidden="true" className="bg-signal-gradient block h-[2px] w-5" />
            Assistant
          </p>
          <h2 id={titleId} className="mt-1.5 text-lg font-semibold tracking-[-0.02em]">
            Ask VAHelpNow
          </h2>
          <p className="mt-1 text-xs text-ink-soft">
            In crisis?{" "}
            <a href={CRISIS_LINE.callHref} className="font-semibold underline">
              {CRISIS_LINE.call}
            </a>{" "}
            or{" "}
            <a href={CRISIS_LINE.textHref} className="font-semibold underline">
              {CRISIS_LINE.text.toLowerCase()}
            </a>
          </p>
        </div>
        <div className="flex items-center gap-1">
          {turns.length > 0 ? (
            <button type="button" onClick={reset} className="px-2 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute hover:text-ink">
              Clear
            </button>
          ) : null}
          <button type="button" onClick={onClose} aria-label="Close assistant" className="flex h-9 w-9 items-center justify-center hover:bg-ink hover:text-paper">
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      </header>

      <div ref={logRef} role="log" aria-label="Conversation" className="flex-1 overflow-y-auto px-5 py-5">
        {turns.length === 0 ? (
          <div>
            <p className="text-[0.95rem] text-ink-soft">General questions about VA disability ratings, pay rates and the claims process. This assistant is not VA and can’t see your records.</p>
            <ul className="mt-5 border-t border-hairline">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion} className="border-b border-hairline">
                  <button
                    type="button"
                    onClick={() => void send(suggestion, true)}
                    disabled={streaming}
                    className="group flex w-full items-center justify-between gap-4 py-3.5 text-left text-[0.95rem] transition-[padding] hover:pl-2"
                  >
                    {suggestion}
                    <Arrow className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-signal" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-5">
            {turns.map((turn, index) => {
              const primary = turn.role === "assistant" ? findPrimaryLink(turn.content) : null;
              const isStreamingTurn = streaming && index === turns.length - 1;
              return (
                <li key={index} className={turn.role === "user" ? "flex justify-end" : ""}>
                  {turn.role === "user" ? (
                    <p className="max-w-[85%] bg-ink px-4 py-2.5 text-[0.95rem] text-paper">{turn.content}</p>
                  ) : (
                    <div className="border-l-2 border-hairline pl-4 text-[0.95rem] leading-relaxed">
                      {turn.content ? (
                        <ChatMessageBody content={turn.content} />
                      ) : (
                        <p className="font-mono text-xs uppercase tracking-[0.12em] text-mute">Writing…</p>
                      )}
                      {primary && !isStreamingTurn ? (
                        <Link
                          href={primary.href}
                          onClick={() => track({ name: "chat_cta_click", props: { href: primary.href } })}
                          className="group bg-signal-gradient mt-4 inline-flex items-center gap-6 px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-none hover:bg-signal-deep"
                        >
                          {primary.label}
                          <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                      ) : null}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {notice ? (
        <div role="alert" className="border-t border-danger/40 bg-stone px-5 py-3 text-sm">
          <p>{notice.message}</p>
          <p className="mt-1.5 flex gap-4">
            <Link href="/free-help" className="font-semibold underline decoration-signal decoration-2 underline-offset-2">
              Free help
            </Link>
            <a href="tel:18008271000" className="font-mono text-xs leading-5 text-ink-soft underline">
              VA: 1-800-827-1000
            </a>
          </p>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="border-t border-ink px-5 pt-3 pb-4">
        <label htmlFor={inputId} className="sr-only">
          Your question
        </label>
        <div className="flex items-end gap-3">
          <textarea
            id={inputId}
            ref={inputRef}
            rows={2}
            value={input}
            maxLength={CHAT_LIMITS.maxUserChars}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask a question"
            className="max-h-32 min-h-[2.75rem] flex-1 resize-none border-0 border-b border-ink/30 bg-transparent py-2 text-[0.95rem] outline-none placeholder:text-mute focus:border-signal"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            aria-label="Send"
            className="bg-signal-gradient flex h-11 w-11 shrink-0 items-center justify-center text-paper transition-colors hover:bg-none hover:bg-signal-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Arrow />
          </button>
        </div>
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${inputId}-website`}>Website</label>
          <input id={`${inputId}-website`} ref={honeypot} name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <p className="mt-3 flex justify-between gap-4 text-[0.72rem] leading-snug text-mute">
          <span>Independent AI assistant, not VA. General information only; it can be wrong. Don&apos;t share personal details.</span>
          <Link href="/privacy" className="shrink-0 underline hover:text-ink">
            Privacy
          </Link>
        </p>
      </form>
    </section>
  );
}
