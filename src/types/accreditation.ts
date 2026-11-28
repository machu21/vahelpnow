/** Who VA accredits to help with benefit claims. VSO representatives are free; attorneys and claims agents may charge fees. */
export type RepresentativeKind = "vso" | "attorney" | "agent";

/** One person on VA's accreditation lists, normalised. Every field is copied from VA's published lists. */
export interface AccreditedPerson {
  /** VA registration number. Unique within a kind. */
  readonly id: string;
  readonly kind: RepresentativeKind;
  readonly firstName: string;
  readonly lastName: string;
  readonly city: string | null;
  /** Two-letter code from `US_STATES`, or null when VA lists no U.S. state or territory. */
  readonly state: string | null;
  /** First five digits of the ZIP code. */
  readonly zip: string | null;
  readonly phone: string | null;
  /** ISO date VA accredited the person. VA lists it for attorneys and claims agents only. */
  readonly accreditedOn: string | null;
  /** POA codes of the VSOs a representative works through. Empty for attorneys and claims agents. */
  readonly organizations: readonly string[];
}

/** A Veterans Service Organization recognised by VA. Phone and city are the organisation's, not a local office's. */
export interface VsoOrganization {
  readonly poa: string;
  readonly name: string;
  readonly phone: string | null;
  readonly city: string | null;
  readonly state: string | null;
}

export interface AccreditationSnapshot {
  /** When the lists were downloaded from VA (ISO timestamp). */
  readonly syncedAt: string;
  readonly source: string;
  /** True only for test fixtures. A sample snapshot can never be deployed to production. */
  readonly sample: boolean;
  readonly people: readonly AccreditedPerson[];
  readonly organizations: readonly VsoOrganization[];
}

/** Compact row passed to the client-side finder. Organisation names travel once, in a separate map. */
export interface FinderRow {
  readonly key: string;
  readonly id: string;
  readonly kind: RepresentativeKind;
  readonly name: string;
  readonly city: string | null;
  readonly zip: string | null;
  readonly phone: string | null;
  readonly since: string | null;
  readonly orgs: readonly string[];
}
