export function ListLoading() {
  return (
    <div className="mt-8" aria-busy="true">
      <p className="sr-only">Loading</p>
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="mb-3 h-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900"
        />
      ))}
    </div>
  );
}
