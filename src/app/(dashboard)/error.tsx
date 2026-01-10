"use client";

import { useEffect } from "react";
import { Button, Card, CardContent } from "@/components/ui";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6">
      <Card className="max-w-lg w-full">
        <CardContent className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-danger text-[32px]">
              error_outline
            </span>
          </div>

          <h2 className="text-xl font-display font-bold text-foreground mb-2">
            Dashboard Error
          </h2>

          <p className="text-foreground-secondary mb-6">
            We encountered an issue loading this page. Please try again.
          </p>

          {process.env.NODE_ENV === "development" && (
            <pre className="text-xs text-left bg-background-tertiary rounded-lg p-4 mb-6 overflow-auto max-h-32">
              {error.message}
            </pre>
          )}

          <div className="flex gap-3 justify-center">
            <Button onClick={reset} icon="refresh">
              Retry
            </Button>
            <Button
              variant="secondary"
              onClick={() => (window.location.href = "/investor")}
            >
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}