"use client";

export function TodayStoryError({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4 text-center space-y-2">
      <p className="text-red-400 text-xs">
        Couldn&apos;t load journals. Please try again.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-xs font-medium text-violet-300 hover:text-white underline underline-offset-4 cursor-pointer"
        >
          Retry
        </button>
      )}
    </div>
  );
}
