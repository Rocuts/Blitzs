export default function DashboardLoading() {
  return (
    <div className="p-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="h-8 w-48 bg-background-tertiary rounded-lg mb-2" />
          <div className="h-4 w-64 bg-background-tertiary rounded" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-32 bg-background-tertiary rounded-lg" />
          <div className="h-10 w-36 bg-background-tertiary rounded-lg" />
        </div>
      </div>

      {/* Metrics Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="p-6 rounded-xl bg-background-secondary border border-border-light"
          >
            <div className="h-4 w-24 bg-background-tertiary rounded mb-4" />
            <div className="h-8 w-32 bg-background-tertiary rounded mb-2" />
            <div className="h-3 w-20 bg-background-tertiary rounded" />
          </div>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 p-6 rounded-xl bg-background-secondary border border-border-light">
          <div className="h-6 w-40 bg-background-tertiary rounded mb-4" />
          <div className="h-64 bg-background-tertiary rounded" />
        </div>
        <div className="p-6 rounded-xl bg-background-secondary border border-border-light">
          <div className="h-6 w-32 bg-background-tertiary rounded mb-4" />
          <div className="h-48 w-48 mx-auto rounded-full bg-background-tertiary" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="rounded-xl bg-background-secondary border border-border-light overflow-hidden">
        <div className="p-4 border-b border-border-light">
          <div className="h-6 w-32 bg-background-tertiary rounded" />
        </div>
        <div className="p-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 py-4 border-b border-border-light last:border-0"
            >
              <div className="w-10 h-10 rounded-lg bg-background-tertiary" />
              <div className="flex-1">
                <div className="h-4 w-32 bg-background-tertiary rounded mb-2" />
                <div className="h-3 w-24 bg-background-tertiary rounded" />
              </div>
              <div className="h-4 w-20 bg-background-tertiary rounded" />
              <div className="h-6 w-16 bg-background-tertiary rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}