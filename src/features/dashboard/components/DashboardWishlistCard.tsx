"use client";

/* -------------------------------------------------------------------------- */
/*                           DASHBOARD WISHLIST CARD                          */
/* -------------------------------------------------------------------------- */

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, ShoppingBag } from "lucide-react";
import { ROUTES } from "@/constants/constants";
import { cn } from "@/lib/utils";
import { useGetWishlistQuery } from "@/features/wishlist/services/wishlist.service";
import {
  getCategoryBadgeClass,
  getLinkHostname,
  isValidProductUrl,
} from "@/features/wishlist/utils/wishlist.utils";

const MAX_PREVIEW_ITEMS = 4;

export function DashboardWishlistCard() {
  const { data, isLoading, isError, refetch } = useGetWishlistQuery({
    status: "want",
  });

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const counts = data?.counts ?? { wantToBuy: 0, purchased: 0, total: 0 };

  const previewItems = useMemo(
    () => items.slice(0, MAX_PREVIEW_ITEMS),
    [items],
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.22, ease: "easeOut" }}
      aria-labelledby="dashboard-wishlist-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
            <ShoppingBag aria-hidden className="h-4 w-4 text-violet-400" />
          </div>
          <div className="min-w-0">
            <h2
              id="dashboard-wishlist-heading"
              className="text-white text-sm font-semibold leading-none"
            >
              Wishlist
            </h2>
            <p className="text-white/40 text-xs mt-1 truncate tabular-nums">
              {isLoading
                ? "Loading…"
                : `${counts.wantToBuy} to buy · ${counts.purchased} purchased`}
            </p>
          </div>
        </div>

        <Link
          href={ROUTES.WISHLIST}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-white/50 hover:text-violet-300 hover:bg-white/[0.05] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
        >
          <span>View all</span>
          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-2.5">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-9 w-full animate-pulse rounded-xl bg-white/[0.06]"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="py-4 text-center space-y-2">
            <p className="text-xs text-red-400/80">
              Couldn&apos;t load your wishlist.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 underline underline-offset-4 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-4 space-y-2">
            <p className="text-white/40 text-xs">
              {counts.purchased > 0
                ? "Everything on your list is purchased."
                : "Your wishlist is empty."}
            </p>
            <Link
              href={
                counts.purchased > 0
                  ? `${ROUTES.WISHLIST}?tab=purchased`
                  : ROUTES.WISHLIST
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              <span>
                {counts.purchased > 0 ? "View purchased items" : "Add an item"}
              </span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {previewItems.map((item) => {
              const safeLink =
                item.productLink && isValidProductUrl(item.productLink)
                  ? item.productLink
                  : null;

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5 min-w-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full bg-violet-400/80 shrink-0"
                    />
                    <span className="text-sm text-white/85 truncate">
                      {item.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.category && (
                      <span
                        className={cn(
                          "hidden sm:inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded-md border max-w-[110px] truncate",
                          getCategoryBadgeClass(item.category),
                        )}
                      >
                        {item.category}
                      </span>
                    )}

                    {safeLink && (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Open ${getLinkHostname(safeLink)}`}
                        aria-label={`Open link for ${item.name}`}
                        className="h-6 w-6 rounded-md flex items-center justify-center text-sky-400/80 hover:text-sky-300 hover:bg-sky-500/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}

            {items.length > MAX_PREVIEW_ITEMS && (
              <p className="text-[11px] text-white/35 px-1 tabular-nums">
                +{items.length - MAX_PREVIEW_ITEMS} more to buy
              </p>
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}
