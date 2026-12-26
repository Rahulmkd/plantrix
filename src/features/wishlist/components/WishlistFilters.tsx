"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IWishlistCounts, WishlistTab } from "../types/wishlist.types";
import { WishlistCategorySelect } from "./WishlistCategorySelect";

interface WishlistFiltersProps {
  activeTab: WishlistTab;
  onTabChange: (tab: WishlistTab) => void;
  counts: IWishlistCounts;
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  categories: string[];
  onCategoryChange: (value: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function WishlistFilters({
  activeTab,
  onTabChange,
  counts,
  search,
  onSearchChange,
  category,
  categories,
  onCategoryChange,
  hasActiveFilters,
  onClearFilters,
}: WishlistFiltersProps) {
  return (
    <div className="space-y-3">
      {/* Tabs + Controls row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Want to Buy / Purchased Tabs */}
        <div
          role="tablist"
          aria-label="Wishlist status tabs"
          className="inline-flex items-center p-1 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-sm self-start"
        >
          <TabButton
            active={activeTab === "want"}
            label="Want to Buy"
            count={counts.wantToBuy}
            onClick={() => onTabChange("want")}
          />
          <TabButton
            active={activeTab === "purchased"}
            label="Purchased"
            count={counts.purchased}
            onClick={() => onTabChange("purchased")}
          />
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl">
          <div className="relative flex-1 min-w-0">
            <Search className="h-3.5 w-3.5 text-white/35 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search items or notes..."
              aria-label="Search wishlist items"
              className="w-full h-10 rounded-xl border border-white/10 bg-white/[0.04] pl-9 pr-8 text-xs text-white placeholder:text-white/30 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/35 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <WishlistCategorySelect
            value={category}
            categories={categories}
            onChange={onCategoryChange}
            includeAllOption
            placement="popover"
            ariaLabel="Filter by category"
            className="sm:min-w-[195px]"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center">
          <button
            type="button"
            onClick={onClearFilters}
            className="text-[11px] font-medium text-white/45 hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap",
        active
          ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-900/30"
          : "text-white/50 hover:text-white/80 hover:bg-white/[0.04]",
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "px-1.5 py-0.5 rounded-full text-[10px] leading-none font-semibold",
          active
            ? "bg-white/20 text-white"
            : "bg-white/[0.06] text-white/45",
        )}
      >
        {count}
      </span>
    </button>
  );
}
