"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-danger text-[32px]">
            error
          </span>
        </div>

        <h1 className="text-2xl font-display font-bold text-foreground mb-2">
          Something went wrong
        </h1>

        <p className="text-foreground-secondary mb-6">
          We apologize for the inconvenience. An unexpected error has occurred.
        </p>

        {error.digest && (
          <p className="text-xs text-foreground-muted font-mono mb-4">
            Error ID: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} icon="refresh">
            Try Again
          </Button>
          <Button
            variant="secondary"
            onClick={() => (window.location.href = "/")}
          >
            Go Home
          </Button>
        </div>

        <div className="mt-8 p-4 rounded-lg bg-background-secondary border border-border-light text-left">
          <p className="text-sm text-foreground-secondary">
            If this problem persists, please{" "}
            <a
              href="mailto:support@capitalinvest.com"
              className="text-accent hover:underline"
            >
              contact support
            </a>{" "}
            with the error ID above.
          </p>
        </div>
      </div>
    </div>
  );
}