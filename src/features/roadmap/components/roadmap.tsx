"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Compass, ExternalLink, Map, Plus } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/constants";
import { cn } from "@/lib/utils";
import {
  useDeleteRoadmapMutation,
  useGetRoadmapsQuery,
} from "../services/roadmap.service";
import { IRoadmapResource } from "../types/roadmap.types";
import {
  getRoadmapApiErrorMessage,
  getRoadmapHostname,
} from "../utils/roadmap.utils";
import { RoadmapCard } from "./RoadmapCard";
import { RoadmapDeleteModal } from "./RoadmapDeleteModal";
import { RoadmapFormModal } from "./RoadmapFormModal";

const DEFAULT_ROADMAP_HOST = getRoadmapHostname(ROUTES.ROADMAP);

export function Roadmapsh() {
  const { data, isLoading, isError, refetch } = useGetRoadmapsQuery();
  const [deleteRoadmap, { isLoading: isDeleting }] = useDeleteRoadmapMutation();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [resourceToEdit, setResourceToEdit] =
    useState<IRoadmapResource | null>(null);
  const [resourceToDelete, setResourceToDelete] =
    useState<IRoadmapResource | null>(null);

  const resources = data ?? [];

  const handleConfirmDelete = async () => {
    if (!resourceToDelete) return;
    try {
      await deleteRoadmap(resourceToDelete.id).unwrap();
      toast.success(`"${resourceToDelete.title}" deleted.`);
      setResourceToDelete(null);
    } catch (err) {
      toast.error(getRoadmapApiErrorMessage(err, "Couldn't delete roadmap."));
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header Card (matches Dashboard, My Vision, Wishlist, My Story) */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={cn(
          "rounded-2xl",
          "border border-white/10",
          "bg-white/[0.04]",
          "backdrop-blur-xl",
          "p-5 sm:p-6",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Map
                aria-hidden
                className="h-5 w-5 shrink-0 text-violet-400"
              />
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                <span className="text-gradient">Roadmap</span>
              </h1>
            </div>

            <p className="mt-1 ml-7 text-sm text-white/40">
              Save and organize your learning roadmaps and resources.
            </p>

            {isLoading ? (
              <div className="mt-2.5 flex items-center gap-4">
                <span className="h-4 w-28 animate-pulse rounded bg-white/10" />
              </div>
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold tabular-nums text-violet-400">
                    {resources.length}
                  </span>
                  <span>
                    {resources.length === 1
                      ? "saved roadmap"
                      : "saved roadmaps"}
                  </span>
                </span>
              </div>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsAddOpen(true)}
            className={cn(
              "group relative flex shrink-0 items-center gap-1.5 cursor-pointer",
              "h-9 px-3.5",
              "rounded-lg",
              "text-xs font-semibold text-white",
              "overflow-hidden",
              "bg-linear-to-r from-violet-600 to-indigo-600",
              "border border-violet-500/30",
              "shadow-[0_3px_12px_rgba(109,40,217,0.22)]",
              "hover:shadow-[0_4px_16px_rgba(109,40,217,0.4)]",
              "transition-all duration-300",
              "focus:outline-none",
              "focus-visible:ring-2 focus-visible:ring-violet-500/60",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-0",
                "-translate-x-full skew-x-[-20deg]",
                "bg-linear-to-r from-transparent via-white/20 to-transparent",
                "transition-transform duration-700 ease-out",
                "group-hover:translate-x-full",
              )}
            />
            <Plus
              aria-hidden
              className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90"
            />
            <span className="relative z-10 tracking-tight whitespace-nowrap">
              Add Roadmap
            </span>
          </motion.button>
        </div>
      </motion.header>

      {/* Default External Roadmap Link (preserves existing CrackSDE link) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.04, ease: "easeOut" }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl px-5 py-3.5"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Compass aria-hidden className="h-4 w-4 text-violet-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white/90 truncate">
              Career Roadmaps
            </p>
            <p className="text-xs text-white/40 truncate">
              {DEFAULT_ROADMAP_HOST} · featured resource
            </p>
          </div>
        </div>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-8 px-3 rounded-lg text-xs font-medium self-start sm:self-auto shrink-0 border-white/10 bg-white/[0.04] hover:border-violet-500/35 hover:bg-violet-500/10 hover:text-violet-200 cursor-pointer"
        >
          <a href={ROUTES.ROADMAP} target="_blank" rel="noopener noreferrer">
            <span>Go to Roadmaps</span>
            <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          </a>
        </Button>
      </motion.div>

      {/* Saved Roadmaps Section */}
      <section className="space-y-3" aria-labelledby="saved-roadmaps-heading">
        <h2
          id="saved-roadmaps-heading"
          className="text-[11px] font-medium uppercase tracking-wider text-white/35 px-1"
        >
          Saved Roadmaps
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-36 rounded-2xl border border-white/[0.06] bg-white/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-8 flex flex-col items-center text-center gap-3">
            <AlertCircle className="h-6 w-6 text-red-400" />
            <div>
              <h3 className="text-white font-semibold text-sm">
                Couldn&apos;t load your roadmaps
              </h3>
              <p className="text-white/45 text-xs mt-1">
                Please check your connection and try again.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="cursor-pointer mt-1"
            >
              Retry
            </Button>
          </div>
        ) : resources.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
            <EmptyState
              icon={Map}
              title="No saved roadmaps yet"
              description="Save links to learning paths, guides, or documentation to keep them handy."
              actionLabel="+ Add Roadmap"
              onAction={() => setIsAddOpen(true)}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence initial={false}>
              {resources.map((resource, index) => (
                <RoadmapCard
                  key={resource.id}
                  resource={resource}
                  index={index}
                  onEdit={setResourceToEdit}
                  onDelete={setResourceToDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {(isAddOpen || resourceToEdit) && (
          <RoadmapFormModal
            resourceToEdit={resourceToEdit}
            onClose={() => {
              setIsAddOpen(false);
              setResourceToEdit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {resourceToDelete && (
          <RoadmapDeleteModal
            title={resourceToDelete.title}
            isDeleting={isDeleting}
            onConfirm={handleConfirmDelete}
            onClose={() => setResourceToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
