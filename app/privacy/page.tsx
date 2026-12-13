import {Folio} from "@/components/Folio";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description: "How SNAI Course handles student learning data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </Link>

      <header className="folio space-y-2 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-subtle">
          Privacy &amp; Data Minimization
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Privacy Policy
        </h1>
      <Folio index={7}/></header>

      <div className="space-y-6 text-sm leading-relaxed text-muted">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            Public access
          </h2>
          <p>
            Lessons, practice and tests are available without an account. Anyone
            using this browser profile can see its saved progress. Use a
            separate profile on a shared device.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            What stays in this browser
          </h2>
          <p>
            The site uses local storage for your theme, bookmarks, reading
            history, exercise progress, review dates, mock answers and results.
            Simulated files, terminal history and solution drafts use this tab’s
            session storage. The revision plan is calculated here. Progress does
            not sync across devices.
          </p>
          <p>
            Opening a practice set requests the selected module from this site.
            The request does not include your answers or scores.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            Removing progress
          </h2>
          <p>
            Clear this site&apos;s data in your browser settings to remove saved
            progress on this device. This also removes unfinished attempts and
            your preferences.
          </p>
        </section>
      </div>
    </div>
  );
}
