/**
 * Typed analytics events. Everything goes to window.dataLayer, so GA4 (via NEXT_PUBLIC_GA_ID),
 * Google Tag Manager or any tag manager can pick them up without code changes.
 * Never put personal data (names, emails, notes) in event properties.
 */
export type AnalyticsEvent =
  | { readonly name: "cta_click"; readonly props: { readonly location: string; readonly label: string } }
  | { readonly name: "chat_open"; readonly props: { readonly path: string } }
  | { readonly name: "chat_message_sent"; readonly props: { readonly turn: number; readonly suggested: boolean } }
  | { readonly name: "chat_limited"; readonly props: { readonly code: string } }
  | { readonly name: "chat_cta_click"; readonly props: { readonly href: string } }
  | { readonly name: "calculator_complete"; readonly props: { readonly combined_rating: number; readonly conditions: number } }
  | { readonly name: "crisis_resource_shown"; readonly props: { readonly source: "chat-client" | "chat-server" } };

type DataLayerEntry = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: DataLayerEntry[];
    gtag?: (command: "event", name: string, params: Record<string, unknown>) => void;
  }
}

export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  window.dataLayer ??= [];
  if (window.gtag) window.gtag("event", event.name, { ...event.props });
  else window.dataLayer.push({ event: event.name, ...event.props });
  if (process.env.NODE_ENV === "development") console.debug("[analytics]", event.name, event.props);
}
