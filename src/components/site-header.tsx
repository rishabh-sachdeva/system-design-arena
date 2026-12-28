import Link from "next/link";

const linkClass =
  "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 px-6 dark:border-zinc-800">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-5xl items-center gap-6 text-sm"
      >
        <Link href="/" className="mr-auto font-semibold">
          System Design Arena
        </Link>
        <Link href="/problems" className={linkClass}>
          Problems
        </Link>
        <Link href="/history" className={linkClass}>
          History
        </Link>
      </nav>
    </header>
  );
}
