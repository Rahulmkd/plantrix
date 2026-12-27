"use client";

import { motion } from "framer-motion";
import { ExternalLink, Globe, Pencil, Trash2 } from "lucide-react";
import { IRoadmapResource } from "../types/roadmap.types";
import { getRoadmapHostname, isValidRoadmapUrl } from "../utils/roadmap.utils";

interface RoadmapCardProps {
  resource: IRoadmapResource;
  index: number;
  onEdit: (resource: IRoadmapResource) => void;
  onDelete: (resource: IRoadmapResource) => void;
}

export function RoadmapCard({
  resource,
  index,
  onEdit,
  onDelete,
}: RoadmapCardProps) {
  const safeUrl = isValidRoadmapUrl(resource.url) ? resource.url : null;
  const hostname = getRoadmapHostname(resource.url);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.04, 0.2),
        ease: "easeOut",
      }}
      className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4 hover:border-violet-500/30 hover:bg-white/[0.055] transition-colors duration-200 min-w-0"
    >
      <div className="space-y-3 min-w-0">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Globe aria-hidden className="h-4 w-4 text-violet-400" />
          </div>

          <div className="min-w-0 flex-1">
            {safeUrl ? (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-white hover:text-violet-300 leading-snug line-clamp-2 break-words transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 rounded"
              >
                {resource.title}
              </a>
            ) : (
              <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2 break-words">
                {resource.title}
              </h3>
            )}
            <p className="text-xs text-white/40 mt-1 truncate">{hostname}</p>
          </div>
        </div>

        <p className="text-[11px] text-white/30 truncate" title={resource.url}>
          {resource.url}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400/90 hover:text-sky-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 rounded"
          >
            <span>Open link</span>
            <ExternalLink aria-hidden className="h-3.5 w-3.5 shrink-0" />
          </a>
        ) : (
          <span className="text-[11px] text-white/30">Invalid URL</span>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(resource)}
            aria-label={`Edit "${resource.title}"`}
            title="Edit roadmap"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(resource)}
            aria-label={`Delete "${resource.title}"`}
            title="Delete roadmap"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
