"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IWishlistItem } from "../types/wishlist.types";
import {
  getCategoryBadgeClass,
  getLinkHostname,
  isValidProductUrl,
} from "../utils/wishlist.utils";

interface WishlistItemCardProps {
  item: IWishlistItem;
  onTogglePurchased: (item: IWishlistItem) => void;
  onEdit: (item: IWishlistItem) => void;
  onDelete: (item: IWishlistItem) => void;
}

export function WishlistItemCard({
  item,
  onTogglePurchased,
  onEdit,
  onDelete,
}: WishlistItemCardProps) {
  const safeLink =
    item.productLink && isValidProductUrl(item.productLink)
      ? item.productLink
      : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 backdrop-blur-xl",
        item.purchased
          ? "border-white/[0.07] bg-white/[0.025] hover:border-white/15"
          : "border-white/10 bg-white/[0.04] hover:border-violet-500/30 hover:bg-white/[0.055]",
      )}
    >
      <div className="space-y-3">
        {/* Top Row: Toggle + Name */}
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => onTogglePurchased(item)}
            aria-label={
              item.purchased
                ? `Mark ${item.name} as want to buy`
                : `Mark ${item.name} as purchased`
            }
            title={
              item.purchased ? "Move back to Want to Buy" : "Mark as purchased"
            }
            className="mt-0.5 shrink-0 cursor-pointer transition-transform active:scale-90"
          >
            {item.purchased ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.4)]" />
            ) : (
              <Circle className="h-5 w-5 text-white/25 hover:text-violet-400 transition-colors" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                "text-sm font-semibold leading-snug break-words transition-colors",
                item.purchased ? "line-through text-white/40" : "text-white",
              )}
            >
              {item.name}
            </h3>
          </div>
        </div>

        {/* Category Badge */}
        {item.category && (
          <div className="flex items-center flex-wrap gap-1.5">
            <span
              className={cn(
                "inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md border",
                getCategoryBadgeClass(item.category),
                item.purchased && "opacity-70",
              )}
            >
              {item.category}
            </span>
          </div>
        )}

        {/* Optional Notes */}
        {item.notes && (
          <p
            className={cn(
              "text-xs leading-relaxed line-clamp-2 break-words",
              item.purchased ? "text-white/30" : "text-white/50",
            )}
          >
            {item.notes}
          </p>
        )}
      </div>

      {/* Footer: Meta + Actions */}
      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-3 min-w-0 flex-wrap">
          {item.purchased && item.purchasedAt && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400/75">
              <CheckCircle2 className="h-3 w-3 shrink-0" />
              <span>
                Bought{" "}
                {new Date(item.purchasedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </span>
          )}

          {safeLink && (
            <a
              href={safeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400/90 hover:text-sky-300 transition-colors max-w-[160px]"
              title={safeLink}
            >
              <ExternalLink className="h-3 w-3 shrink-0" />
              <span className="truncate">{getLinkHostname(safeLink)}</span>
            </a>
          )}
        </div>

        <div className="flex items-center gap-1 ml-auto shrink-0">
          <button
            type="button"
            onClick={() => onTogglePurchased(item)}
            className={cn(
              "inline-flex items-center gap-1 h-7 px-2 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer",
              item.purchased
                ? "text-white/55 border-white/10 bg-white/[0.03] hover:text-white hover:bg-white/[0.08]"
                : "text-emerald-300 border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20",
            )}
          >
            {item.purchased ? (
              <>
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">Restore</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3 w-3" />
                <span>Purchased</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.name}`}
            title="Edit item"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Delete ${item.name}`}
            title="Delete item"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
