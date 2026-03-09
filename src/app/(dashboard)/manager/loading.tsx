export default function ManagerDashboardLoading() {
  return (
    <div className="p-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="h-8 w-48 bg-background-tertiary rounded-lg mb-2" />
          <div className="h-4 w-64 bg-background-tertiary rounded" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-28 bg-background-tertiary rounded-lg" />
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

      {/* Performance Chart Skeleton */}
      <div className="p-6 rounded-xl bg-background-secondary border border-border-light mb-8">
        <div className="h-6 w-48 bg-background-tertiary rounded mb-4" />
        <div className="h-[300px] bg-background-tertiary rounded" />
      </div>

      {/* Fund Cards Skeleton */}
      <div className="p-6 rounded-xl bg-background-secondary border border-border-light mb-8">
        <div className="h-6 w-36 bg-background-tertiary rounded mb-2" />
        <div className="h-4 w-64 bg-background-tertiary rounded mb-6" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-4 bg-background-tertiary rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-background-secondary" />
                <div>
                  <div className="h-4 w-40 bg-background-secondary rounded mb-1" />
                  <div className="h-3 w-28 bg-background-secondary rounded" />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 mb-3">
                {[...Array(4)].map((_, j) => (
                  <div key={j}>
                    <div className="h-3 w-12 bg-background-secondary rounded mb-1" />
                    <div className="h-4 w-20 bg-background-secondary rounded" />
                  </div>
                ))}
              </div>
              <div className="h-2 w-full bg-background-secondary rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Submissions Skeleton */}
      <div className="p-6 rounded-xl bg-background-secondary border border-border-light">
        <div className="h-6 w-44 bg-background-tertiary rounded mb-2" />
        <div className="h-4 w-72 bg-background-tertiary rounded mb-6" />
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-background-tertiary rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-background-secondary" />
                <div>
                  <div className="h-4 w-36 bg-background-secondary rounded mb-1" />
                  <div className="h-3 w-24 bg-background-secondary rounded" />
                </div>
              </div>
              <div className="h-6 w-24 bg-background-secondary rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
