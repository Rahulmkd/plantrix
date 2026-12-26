"use client";

import { ROUTES } from "@/constants/constants";

export function Roadmapsh() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <a
        href={ROUTES.ROADMAP}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
      >
        Go to Roadmaps
      </a>
    </div>
  );
}
