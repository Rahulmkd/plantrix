"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, SearchX, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  useDeleteWishlistItemMutation,
  useGetWishlistQuery,
  useToggleWishlistItemMutation,
} from "../services/wishlist.service";
import {
  IWishlistCounts,
  IWishlistItem,
  WishlistQueryParams,
  WishlistTab,
} from "../types/wishlist.types";
import {
  getApiErrorMessage,
  mergeWishlistCategories,
} from "../utils/wishlist.utils";
import { WishlistHeader } from "./WishlistHeader";
import { WishlistFilters } from "./WishlistFilters";
import { WishlistItemCard } from "./WishlistItemCard";
import { WishlistItemModal } from "./WishlistItemModal";
import { WishlistDeleteModal } from "./WishlistDeleteModal";
import { WishlistSkeleton } from "./WishlistSkeleton";

const EMPTY_COUNTS: IWishlistCounts = {
  wantToBuy: 0,
  purchased: 0,
  total: 0,
};

const parseTabParam = (value: string | null): WishlistTab =>
  value === "purchased" ? "purchased" : "want";

export function WishlistPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Derive active tab & category from URL so browser back/forward and
  // returning from other pages preserves the user's exact view.
  const activeTab = parseTabParam(searchParams.get("tab"));
  const categoryFilter = searchParams.get("cat") || "All";

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<IWishlistItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<IWishlistItem | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (!trimmed) {
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const updateUrlParams = (updates: { tab?: WishlistTab; cat?: string }) => {
    const params = new URLSearchParams(searchParams.toString());

    if (updates.tab !== undefined) {
      if (updates.tab === "want") params.delete("tab");
      else params.set("tab", updates.tab);
    }

    if (updates.cat !== undefined) {
      if (!updates.cat || updates.cat === "All") params.delete("cat");
      else params.set("cat", updates.cat);
    }

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (!value.trim()) {
      setDebouncedSearch("");
    }
  };

  const handleTabChange = (tab: WishlistTab) => {
    if (tab === activeTab) return;
    updateUrlParams({ tab });
  };

  const handleCategoryChange = (cat: string) => {
    if (cat === categoryFilter) return;
    updateUrlParams({ cat });
  };

  const queryArgs = useMemo<WishlistQueryParams>(() => {
    const params: WishlistQueryParams = { status: activeTab };
    if (categoryFilter !== "All") params.category = categoryFilter;
    if (debouncedSearch) params.search = debouncedSearch;
    return params;
  }, [activeTab, categoryFilter, debouncedSearch]);

  // Use `currentData` so switching tabs/filters never flashes items from
  // the previously active tab while the new query is loading.
  const { currentData, data, isLoading, isFetching, isError, refetch } =
    useGetWishlistQuery(queryArgs);

  const [toggleItem] = useToggleWishlistItemMutation();
  const [deleteItem, { isLoading: isDeleting }] =
    useDeleteWishlistItemMutation();

  const isTransitioning = isFetching && !currentData;
  const items = currentData?.items ?? [];
  const counts = currentData?.counts ?? data?.counts ?? EMPTY_COUNTS;

  const customCategories = useMemo(
    () => currentData?.customCategories ?? data?.customCategories ?? [],
    [currentData?.customCategories, data?.customCategories],
  );

  const allCategories = useMemo(
    () => mergeWishlistCategories(customCategories),
    [customCategories],
  );

  const hasActiveFilters = Boolean(
    searchInput.trim() || categoryFilter !== "All",
  );

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    if (categoryFilter !== "All") {
      updateUrlParams({ cat: "All" });
    }
  };

  const handleTogglePurchased = async (item: IWishlistItem) => {
    try {
      await toggleItem({ id: item.id, queryArgs }).unwrap();
      toast.success(
        item.purchased
          ? `"${item.name}" moved back to Want to Buy.`
          : `"${item.name}" marked as purchased!`,
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't update item status."));
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteItem(itemToDelete.id).unwrap();
      toast.success(`"${itemToDelete.name}" deleted.`);
      setItemToDelete(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Couldn't delete item."));
    }
  };

  return (
    <div className="space-y-6">
      <WishlistHeader
        counts={counts}
        isLoading={isLoading}
        onAddItem={() => setIsAddOpen(true)}
      />

      <WishlistFilters
        activeTab={activeTab}
        onTabChange={handleTabChange}
        counts={counts}
        search={searchInput}
        onSearchChange={handleSearchChange}
        category={categoryFilter}
        categories={allCategories}
        onCategoryChange={handleCategoryChange}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
      />

      {/* Main Content */}
      {isLoading || isTransitioning ? (
        <WishlistSkeleton />
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-8 flex flex-col items-center text-center gap-3">
          <AlertCircle className="h-7 w-7 text-red-400" />
          <div>
            <h3 className="text-white font-semibold text-sm">
              Couldn&apos;t load your wishlist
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
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
          {hasActiveFilters ? (
            <EmptyState
              icon={SearchX}
              title="No matching items"
              description="Try adjusting your search or clearing the active filters."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : activeTab === "purchased" ? (
            <EmptyState
              icon={CheckCircle2}
              title="No purchased items yet"
              description="Items you mark as purchased will appear here for your records."
              actionLabel="View Want to Buy"
              onAction={() => handleTabChange("want")}
            />
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title="Your wishlist is empty"
              description="Save things you want to buy later — only the item name is required."
              actionLabel="+ Add Item"
              onAction={() => setIsAddOpen(true)}
            />
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {isFetching && (
            <p className="text-[11px] text-white/35 text-right">Updating…</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <WishlistItemCard
                  key={item.id}
                  item={item}
                  onTogglePurchased={handleTogglePurchased}
                  onEdit={setItemToEdit}
                  onDelete={setItemToDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {(isAddOpen || itemToEdit) && (
          <WishlistItemModal
            itemToEdit={itemToEdit}
            customCategories={customCategories}
            defaultCategory={
              !itemToEdit && categoryFilter !== "All"
                ? categoryFilter
                : undefined
            }
            onClose={() => {
              setIsAddOpen(false);
              setItemToEdit(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {itemToDelete && (
          <WishlistDeleteModal
            itemName={itemToDelete.name}
            isDeleting={isDeleting}
            onConfirm={handleConfirmDelete}
            onClose={() => setItemToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
