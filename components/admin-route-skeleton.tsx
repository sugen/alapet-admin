export function AdminRouteSkeleton() {
  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mb-5 flex min-h-[56px] flex-wrap items-center justify-between gap-4">
        <div>
          <div className="h-8 w-36 animate-pulse rounded bg-[#E5DED2]" />
          <div className="mt-2 h-4 w-72 animate-pulse rounded bg-[#E5DED2]" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="h-9 w-64 animate-pulse rounded-lg bg-[#E5DED2]" />
          <div className="h-9 w-28 animate-pulse rounded-lg bg-[#E5DED2]" />
          <div className="h-9 w-20 animate-pulse rounded-lg bg-[#D4CABA]" />
          <div className="h-9 w-20 animate-pulse rounded-lg bg-[#E5DED2]" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={`stat-${index}`} className="rounded-xl border border-[#E5DED2] bg-white px-4 py-4">
            <div className="h-4 w-24 animate-pulse rounded bg-[#E5DED2]" />
            <div className="mt-4 h-8 w-16 animate-pulse rounded bg-[#D4CABA]" />
          </div>
        ))}
      </div>

      <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#E5DED2] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5DED2] px-5 py-4">
          <div className="h-5 w-32 animate-pulse rounded bg-[#E5DED2]" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-20 animate-pulse rounded-lg bg-[#E5DED2]" />
            <div className="h-9 w-20 animate-pulse rounded-lg bg-[#E5DED2]" />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden px-5 py-4">
          <div className="grid grid-cols-6 gap-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={`header-${index}`} className="h-4 animate-pulse rounded bg-[#D9D2C6]" />
            ))}
          </div>
          <div className="mt-4 space-y-3">
            {Array.from({ length: 8 }, (_, row) => (
              <div key={`row-${row}`} className="grid grid-cols-6 gap-3">
                {Array.from({ length: 6 }, (_, column) => (
                  <div key={`cell-${row}-${column}`} className="h-4 animate-pulse rounded bg-[#EDE7DB]" />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DED2] px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="h-4 w-20 animate-pulse rounded bg-[#E5DED2]" />
            <div className="h-4 w-24 animate-pulse rounded bg-[#E5DED2]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-9 w-16 animate-pulse rounded-lg bg-[#E5DED2]" />
            <div className="h-9 w-9 animate-pulse rounded-lg bg-[#E5DED2]" />
            <div className="h-9 w-16 animate-pulse rounded-lg bg-[#E5DED2]" />
            <div className="h-9 w-20 animate-pulse rounded-lg bg-[#E5DED2]" />
          </div>
        </div>
      </div>
    </section>
  );
}