/**
 * People who asked us to hide their listing. VA's list stays the source of truth; this only hides an entry on this site.
 * Add the kind and VA registration number, plus the date of the request. Takes effect on the next build.
 */
export const SUPPRESSED_LISTINGS: readonly { readonly kind: "vso" | "attorney" | "agent"; readonly id: string; readonly requestedOn: string }[] = [];
