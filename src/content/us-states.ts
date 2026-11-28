/** States, DC and inhabited territories that get a directory page. Military (AA/AE/AP) and foreign addresses do not. */
export const US_STATES = [
  ["AL", "Alabama"],
  ["AK", "Alaska"],
  ["AZ", "Arizona"],
  ["AR", "Arkansas"],
  ["CA", "California"],
  ["CO", "Colorado"],
  ["CT", "Connecticut"],
  ["DE", "Delaware"],
  ["DC", "District of Columbia"],
  ["FL", "Florida"],
  ["GA", "Georgia"],
  ["HI", "Hawaii"],
  ["ID", "Idaho"],
  ["IL", "Illinois"],
  ["IN", "Indiana"],
  ["IA", "Iowa"],
  ["KS", "Kansas"],
  ["KY", "Kentucky"],
  ["LA", "Louisiana"],
  ["ME", "Maine"],
  ["MD", "Maryland"],
  ["MA", "Massachusetts"],
  ["MI", "Michigan"],
  ["MN", "Minnesota"],
  ["MS", "Mississippi"],
  ["MO", "Missouri"],
  ["MT", "Montana"],
  ["NE", "Nebraska"],
  ["NV", "Nevada"],
  ["NH", "New Hampshire"],
  ["NJ", "New Jersey"],
  ["NM", "New Mexico"],
  ["NY", "New York"],
  ["NC", "North Carolina"],
  ["ND", "North Dakota"],
  ["OH", "Ohio"],
  ["OK", "Oklahoma"],
  ["OR", "Oregon"],
  ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"],
  ["SC", "South Carolina"],
  ["SD", "South Dakota"],
  ["TN", "Tennessee"],
  ["TX", "Texas"],
  ["UT", "Utah"],
  ["VT", "Vermont"],
  ["VA", "Virginia"],
  ["WA", "Washington"],
  ["WV", "West Virginia"],
  ["WI", "Wisconsin"],
  ["WY", "Wyoming"],
  ["PR", "Puerto Rico"],
  ["GU", "Guam"],
  ["VI", "U.S. Virgin Islands"],
  ["AS", "American Samoa"],
  ["MP", "Northern Mariana Islands"],
] as const;

export type StateCode = (typeof US_STATES)[number][0];

export interface UsState {
  readonly code: StateCode;
  readonly name: string;
  readonly slug: string;
}

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const STATES: readonly UsState[] = US_STATES.map(([code, name]) => ({ code, name, slug: slugify(name) }));

const BY_CODE = new Map(STATES.map((state) => [state.code as string, state]));
const BY_SLUG = new Map(STATES.map((state) => [state.slug, state]));

/** Maps VA's free-text state field ("TX", "Tx", " tx ") to a known code, or null. */
export function normaliseStateCode(value: string): StateCode | null {
  return BY_CODE.get(value.trim().toUpperCase())?.code ?? null;
}

export const stateByCode = (code: string): UsState | undefined => BY_CODE.get(code);
export const stateBySlug = (slug: string): UsState | undefined => BY_SLUG.get(slug);

export const DIRECTORY_PATH = "/accredited-representatives";
export const statePath = (state: Pick<UsState, "slug">) => `${DIRECTORY_PATH}/${state.slug}`;
