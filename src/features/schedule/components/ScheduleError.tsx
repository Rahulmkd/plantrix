"use client";

export function ScheduleError({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-6 text-center space-y-3">
      <p className="text-red-400 text-sm">
        Couldn&apos;t load your weekly plan. Please try again.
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
