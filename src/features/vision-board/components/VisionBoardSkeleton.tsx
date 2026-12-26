export function VisionBoardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Minimal Underline Tabs */}
      <div className="flex items-center gap-5 border-b border-white/[0.07] pb-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-4 w-28 rounded bg-white/[0.07]" />
        ))}
      </div>

      {/* Active Vision Panel */}
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="h-6 w-48 rounded bg-white/[0.08]" />
          <div className="h-8 w-24 rounded-lg bg-white/[0.07]" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <div className="h-3 w-32 rounded bg-white/[0.06]" />
            <div className="h-3 w-8 rounded bg-white/[0.08]" />
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/[0.07]" />
        </div>
      </div>

      {/* Minimal Goal Cards */}
      <div className="space-y-2.5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-5 py-4 flex items-start gap-3.5"
          >
            <div className="h-4 w-6 rounded bg-white/[0.08] shrink-0 mt-0.5" />
            <div className="h-[18px] w-[18px] rounded-[5px] bg-white/[0.07] shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-white/[0.08]" />
              <div className="h-3 w-4/5 rounded bg-white/[0.05]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
