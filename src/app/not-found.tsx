import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell, primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">
          We could not find that page
        </h1>
        <p className={`mt-4 max-w-xl leading-7 ${mutedText}`}>
          The link may be wrong, or the session may belong to another account.
          If it is yours, check that you are signed in to the right one.
        </p>
        <Link href="/problems" className={`mt-6 ${primaryButton}`}>
          Go to problems
        </Link>
      </main>
    </>
  );
}
