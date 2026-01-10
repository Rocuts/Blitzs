export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        {/* Animated Logo */}
        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-accent text-[28px]">
              account_balance
            </span>
          </div>
          <div className="absolute inset-0 rounded-xl border-2 border-accent/30 animate-ping" />
        </div>

        {/* Loading Text */}
        <p className="text-sm text-foreground-secondary animate-pulse">
          Loading...
        </p>
      </div>
    </div>
  );
}