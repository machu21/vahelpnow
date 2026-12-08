import { describe, expect, it } from "vitest";
import { findPrimaryLink, isInternalPath } from "@/components/interactive/chat-message";
import { CRISIS_REPLY, detectCrisis } from "@/lib/chat/crisis";
import { CHAT_SESSION_TTL_MS, createSessionToken, verifySessionToken } from "@/lib/chat/session";
import { findBannedPhrases } from "@/lib/copy-lint";
import { chatRequestSchema } from "@/lib/schemas";
import { buildKnowledgePack, buildSystemInstruction } from "@/services/chat-knowledge";
import { GUIDES } from "@/content/guides";
import { CURRENT_RATES } from "@/content/rates/current";

const SECRET = "x".repeat(40);

describe("chat session token", () => {
  it("round-trips a valid token", () => {
    const { token, sid } = createSessionToken(SECRET, 1_000);
    expect(verifySessionToken(token, SECRET, 2_000)).toBe(sid);
  });

  it("rejects tampering, a wrong secret, expiry and garbage", () => {
    const { token } = createSessionToken(SECRET, 1_000);
    const [body, signature] = token.split(".");
    const forged = `${Buffer.from(JSON.stringify({ sid: "attacker", iat: 1_000 })).toString("base64url")}.${signature}`;
    expect(verifySessionToken(forged, SECRET, 2_000)).toBeNull();
    expect(verifySessionToken(`${body}.${signature}x`, SECRET, 2_000)).toBeNull();
    expect(verifySessionToken(token, "y".repeat(40), 2_000)).toBeNull();
    expect(verifySessionToken(token, SECRET, 1_000 + CHAT_SESSION_TTL_MS + 1)).toBeNull();
    expect(verifySessionToken("not-a-token", SECRET)).toBeNull();
    expect(verifySessionToken(undefined, SECRET)).toBeNull();
  });
});

describe("chatRequestSchema", () => {
  const user = (content: string) => ({ role: "user" as const, content });
  const assistant = (content: string) => ({ role: "assistant" as const, content });

  it("accepts an alternating conversation ending with the visitor", () => {
    expect(chatRequestSchema.safeParse({ messages: [user("hi"), assistant("hello"), user("price?")], elapsedMs: 5000 }).success).toBe(true);
  });

  it.each([
    ["empty history", []],
    ["13 messages", Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? user("q") : assistant("a")))],
    ["ending with the assistant", [user("hi"), assistant("hello")]],
    ["two visitor messages in a row", [user("a"), user("b")]],
    ["starting with the assistant", [assistant("a"), user("b")]],
    ["an oversized visitor message", [user("x".repeat(801))]],
    ["a blank visitor message", [user("   ")]],
  ])("rejects %s", (_label, messages) => {
    expect(chatRequestSchema.safeParse({ messages, elapsedMs: 5000 }).success).toBe(false);
  });

  it("requires elapsedMs", () => {
    expect(chatRequestSchema.safeParse({ messages: [user("hi")] }).success).toBe(false);
  });
});

describe("knowledge pack", () => {
  it("contains VA's published rates with their effective date and source", () => {
    const pack = buildKnowledgePack([]);
    expect(pack).toContain(CURRENT_RATES.effectiveDate);
    expect(pack).toContain(CURRENT_RATES.sourceUrl);
    expect(pack).toContain("$2,032.55");
    expect(pack).toContain("$4,080.37");
    // Cells VA prints that break its own pattern reach the assistant with their caution.
    for (const entry of CURRENT_RATES.cellNotes) expect(pack).toContain(entry.note);
  });

  it("uses reviewed guides only: drafts never reach the assistant", () => {
    const draft = GUIDES[0]!;
    expect(draft.status).toBe("draft");
    expect(buildKnowledgePack()).not.toContain(draft.sections[0]!.paragraphs[0]!);
    const reviewed = { ...draft, status: "reviewed" as const };
    expect(buildKnowledgePack([reviewed])).toContain(draft.sections[0]!.paragraphs[0]!);
  });

  it("states independence and free help, and uses no banned copy", () => {
    const pack = buildKnowledgePack([]);
    expect(pack).toContain("Not affiliated with the U.S. Department of Veterans Affairs");
    expect(pack).toContain("/free-help");
    expect(findBannedPhrases(pack)).toEqual([]);
  });

  it("puts the rules (with crisis handling) before the facts and is stable across calls", () => {
    const instruction = buildSystemInstruction();
    expect(instruction.indexOf("Rules:")).toBeLessThan(instruction.indexOf("KNOWLEDGE"));
    expect(instruction).toContain("Dial 988 then press 1");
    expect(buildSystemInstruction()).toBe(instruction);
  });
});

describe("crisis detection", () => {
  it.each([
    "I've been thinking about suicide",
    "i want to kill myself",
    "Some days I want to end it all",
    "I don't want to live anymore",
    "everyone would be better off without me",
    "thinking about self-harm again",
    "I’m going to hurt myself",
  ])("detects %j", (text) => {
    expect(detectCrisis(text)).toBe(true);
  });

  it.each([
    "What is the rate for 70% with a spouse?",
    "My PTSD rating is 50%, how does VA math work?",
    "How do I file for hearing loss?",
    "Can a survivor get DIC?",
  ])("does not flag %j", (text) => {
    expect(detectCrisis(text)).toBe(false);
  });

  it("replies with the Veterans Crisis Line call, text and chat options", () => {
    expect(CRISIS_REPLY).toContain("Dial 988 then press 1");
    expect(CRISIS_REPLY).toContain("Text 838255");
    expect(CRISIS_REPLY).toContain("VeteransCrisisLine.net");
  });
});

describe("chat message links", () => {
  it("only treats same-site relative paths as links", () => {
    expect(isInternalPath("/pricing")).toBe(true);
    expect(isInternalPath("//evil.example")).toBe(false);
    expect(isInternalPath("https://evil.example")).toBe(false);
    expect(isInternalPath("javascript:alert(1)")).toBe(false);
    expect(isInternalPath("/\\evil.example")).toBe(false);
  });

  it("prefers the free-help link as the primary next step", () => {
    expect(findPrimaryLink("Try the [calculator](/tools/va-disability-calculator) or [Free help](/free-help).")).toEqual({
      href: "/free-help",
      label: "Get free accredited help",
    });
    expect(findPrimaryLink("Use the [calculator](/tools/va-disability-calculator).")?.href).toBe("/tools/va-disability-calculator");
    expect(findPrimaryLink("See [evil](//evil.example/free-help).")).toBeNull();
    expect(findPrimaryLink("No link here.")).toBeNull();
  });
});
