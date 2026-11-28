import { Grid } from "@/components/ui/layout";
import { SITE, VA_CONTACT } from "@/content/site";
import { formatSyncDate } from "@/services/accreditation/directory";

/** How the directory is sourced, what free vs paid means, and how to correct or hide a listing. Shown on every directory page. */
export function DirectoryNotes({ syncedAt }: { readonly syncedAt: string }) {
  return (
    <Grid className="gap-y-10">
      <section aria-labelledby="free-or-paid" className="col-span-4 md:col-span-6">
        <h2 id="free-or-paid" className="text-display text-3xl">
          Free or paid?
        </h2>
        <p className="mt-4 text-ink-soft">
          VA says help from an accredited VSO representative on your VA benefit claims is always free. VA says accredited attorneys and claims agents can
          charge fees for their services.
        </p>
        <p className="mt-4 text-ink-soft">Be cautious of anyone who is not accredited and asks for payment to help with a claim.</p>
      </section>
      <section aria-labelledby="about-list" className="col-span-4 md:col-span-5 md:col-start-8">
        <h2 id="about-list" className="text-display text-3xl">
          About this list
        </h2>
        <p className="mt-4 text-ink-soft">
          Copied from VA&apos;s accreditation lists on {formatSyncDate(syncedAt)}. VA updates its lists every Monday, Wednesday and Friday evening, so
          check a person on{" "}
          <a href={VA_CONTACT.accreditationSearch} className="underline">
            VA&apos;s accreditation search
          </a>{" "}
          before you work with them. No one pays to be listed here.
        </p>
        <p className="mt-4 text-sm text-ink-soft">
          Organization phone numbers reach the organization, which may be a state or national office. VA keeps this list: to correct a listing, email VA&apos;s
          Office of General Counsel at{" "}
          <a href={`mailto:${VA_CONTACT.accreditationEmail}`} className="underline">
            {VA_CONTACT.accreditationEmail}
          </a>
          . Listed and want your entry hidden on {SITE.name}? Email{" "}
          <a href={`mailto:${SITE.email}`} className="underline">
            {SITE.email}
          </a>
          .
        </p>
      </section>
    </Grid>
  );
}

/** Shown only when the page is built from test fixtures. Production builds refuse sample data. */
export function SampleDataNotice() {
  return (
    <p role="note" className="border-l-2 border-signal bg-stone px-4 py-3 text-sm">
      Sample data for development and testing. These are not real people.
    </p>
  );
}
