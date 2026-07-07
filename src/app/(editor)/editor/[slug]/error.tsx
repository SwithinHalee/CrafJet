"use client";

export default function EditorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
      <h1 className="text-2xl font-bold text-red-600">Something went wrong</h1>
      <p className="max-w-md text-muted-foreground">
        The editor encountered an error. Please try refreshing.
      </p>
      <p className="text-xs text-muted-foreground">
        {error.message || error.digest}
      </p>
      <button
        onClick={reset}
        className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground"
      >
        Try Again
      </button>
    </div>
  );
}
