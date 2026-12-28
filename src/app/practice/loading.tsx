export default function PracticeLoading() {
  return (
    <main className="flex h-dvh flex-col" aria-busy="true">
      <p className="sr-only">Loading your session</p>
      <div className="h-[3.25rem] border-b border-zinc-200 dark:border-zinc-800" />
      <div className="flex flex-1">
        <div className="hidden w-[22rem] animate-pulse border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 lg:block" />
      </div>
    </main>
  );
}
