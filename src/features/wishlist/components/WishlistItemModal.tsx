"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Link2, Plus, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { FormField } from "@/components/shared/FormField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { IWishlistCategory, IWishlistItem } from "../types/wishlist.types";
import {
  useCreateWishlistCategoryMutation,
  useCreateWishlistItemMutation,
  useUpdateWishlistItemMutation,
} from "../services/wishlist.service";
import {
  getApiErrorMessage,
  isValidProductUrl,
  mergeWishlistCategories,
} from "../utils/wishlist.utils";
import { WishlistCategorySelect } from "./WishlistCategorySelect";

interface WishlistItemModalProps {
  itemToEdit?: IWishlistItem | null;
  customCategories: IWishlistCategory[];
  defaultCategory?: string;
  onClose: () => void;
}

export function WishlistItemModal({
  itemToEdit,
  customCategories,
  defaultCategory,
  onClose,
}: WishlistItemModalProps) {
  const [localCustomCategories, setLocalCustomCategories] = useState<string[]>(
    [],
  );
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const merged = mergeWishlistCategories(
      customCategories,
      itemToEdit?.category,
    );
    const seen = new Set(merged.map((c) => c.toLowerCase()));
    const combined = [...merged];
    for (const localCat of localCustomCategories) {
      if (!seen.has(localCat.toLowerCase())) {
        seen.add(localCat.toLowerCase());
        combined.push(localCat);
      }
    }
    return combined;
  }, [customCategories, itemToEdit?.category, localCustomCategories]);

  // Form state (only name is required)
  const [name, setName] = useState(itemToEdit?.name ?? "");
  const [category, setCategory] = useState(
    itemToEdit?.category ??
      (defaultCategory && defaultCategory !== "All" ? defaultCategory : ""),
  );
  const [productLink, setProductLink] = useState(itemToEdit?.productLink ?? "");
  const [notes, setNotes] = useState(itemToEdit?.notes ?? "");

  const [errors, setErrors] = useState<{
    name?: string;
    link?: string;
    general?: string;
  }>({});

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => nameInputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isCreatingCategory) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, isCreatingCategory]);

  // Prevent background page scrolling while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const [createItem, { isLoading: isCreating }] =
    useCreateWishlistItemMutation();
  const [updateItem, { isLoading: isUpdating }] =
    useUpdateWishlistItemMutation();
  const [createCategory, { isLoading: isSavingCategory }] =
    useCreateWishlistCategoryMutation();

  const isLoading = isCreating || isUpdating;

  const handleCreateCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError("Please enter a category name.");
      return;
    }
    if (trimmed.length > 60) {
      setCategoryError("Category name must be 60 characters or less.");
      return;
    }

    const match = availableCategories.find(
      (c) => c.toLowerCase() === trimmed.toLowerCase(),
    );
    if (match) {
      setCategory(match);
      setIsCreatingCategory(false);
      setNewCategoryName("");
      setCategoryError(null);
      return;
    }

    setCategoryError(null);
    try {
      const created = await createCategory(trimmed).unwrap();
      setLocalCustomCategories((prev) => [...prev, created.name]);
      setCategory(created.name);
      setNewCategoryName("");
      setIsCreatingCategory(false);
      toast.success(`Category "${created.name}" created.`);
    } catch (err) {
      setCategoryError(
        getApiErrorMessage(err, "Couldn't create category. Please try again."),
      );
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isLoading) return;

    const nextErrors: typeof errors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      nextErrors.name = "Item name is required.";
    }

    const trimmedLink = productLink.trim();
    if (trimmedLink && !isValidProductUrl(trimmedLink)) {
      nextErrors.link = "Enter a valid http:// or https:// URL.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    let finalCategory: string | null = category.trim() || null;
    if (isCreatingCategory && newCategoryName.trim()) {
      finalCategory = newCategoryName.trim();
    }

    const payload = {
      name: trimmedName,
      category: finalCategory,
      productLink: trimmedLink || null,
      notes: notes.trim() || null,
    };

    try {
      if (itemToEdit) {
        await updateItem({ id: itemToEdit.id, data: payload }).unwrap();
        toast.success("Wishlist item updated.");
      } else {
        await createItem(payload).unwrap();
        toast.success("Added to your wishlist.");
      }
      onClose();
    } catch (err) {
      setErrors({
        general: getApiErrorMessage(
          err,
          itemToEdit
            ? "Couldn't update this item. Please try again."
            : "Couldn't add this item. Please try again.",
        ),
      });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={() => !isLoading && onClose()}>
      <ModalPanel className="max-w-md max-h-[85vh] flex flex-col my-auto">
        {/* Pinned Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
              <ShoppingBag className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {itemToEdit ? "Edit Wishlist Item" : "Add Wishlist Item"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5 text-white/60" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          id="wishlist-item-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-4 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]"
        >
          {errors.general && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {errors.general}
            </div>
          )}

          {/* Item Name (Required) */}
          <FormField
            id="wl-name"
            label="Item name"
            required
            error={errors.name}
          >
            <Input
              ref={nameInputRef}
              id="wl-name"
              placeholder="Enter item name"
              maxLength={160}
              value={name}
              error={errors.name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
            />
          </FormField>

          {/* Category + Create Custom Category */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={isCreatingCategory ? "wl-new-category" : "wl-category"}
                className="text-xs font-medium text-white/60"
              >
                Category
              </label>
              {!isCreatingCategory ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingCategory(true);
                    setNewCategoryName("");
                    setCategoryError(null);
                  }}
                  className="text-[11px] font-medium text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>New category</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingCategory(false);
                    setNewCategoryName("");
                    setCategoryError(null);
                  }}
                  className="text-[11px] text-white/40 hover:text-white/70 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            {isCreatingCategory ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    id="wl-new-category"
                    autoFocus
                    type="text"
                    maxLength={60}
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      if (categoryError) setCategoryError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleCreateCategory();
                      } else if (e.key === "Escape") {
                        e.stopPropagation();
                        setIsCreatingCategory(false);
                        setCategoryError(null);
                      }
                    }}
                    placeholder="Enter category name"
                    className="flex-1 min-w-0 h-10 rounded-xl border border-violet-500/50 bg-white/[0.06] px-3 text-xs text-white placeholder:text-white/30 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCategory}
                    disabled={!newCategoryName.trim() || isSavingCategory}
                    className="h-10 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{isSavingCategory ? "Saving..." : "Add"}</span>
                  </button>
                </div>
                {categoryError && (
                  <p className="text-[11px] text-red-400">{categoryError}</p>
                )}
              </div>
            ) : (
              <WishlistCategorySelect
                id="wl-category"
                value={category}
                categories={availableCategories}
                onChange={setCategory}
                placement="inline"
                ariaLabel="Select category"
              />
            )}
          </div>

          {/* Product Link */}
          <FormField
            id="wl-link"
            label="Product link (optional)"
            error={errors.link}
          >
            <div className="relative">
              <Link2 className="h-3.5 w-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="wl-link"
                type="url"
                placeholder="Paste product URL"
                value={productLink}
                error={errors.link}
                onChange={(e) => {
                  setProductLink(e.target.value);
                  if (errors.link) {
                    setErrors((prev) => ({ ...prev, link: undefined }));
                  }
                }}
                className="pl-9"
              />
            </div>
          </FormField>

          {/* Notes */}
          <FormField id="wl-notes" label="Notes (optional)">
            <Textarea
              id="wl-notes"
              rows={2}
              maxLength={2000}
              placeholder="Add notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[68px] text-xs"
            />
          </FormField>
        </form>

        {/* Pinned Footer */}
        <div className="shrink-0 p-4 sm:p-5 border-t border-white/[0.06] bg-[#0e0e16]/95 backdrop-blur-sm flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1 h-10 rounded-full border-white/20 bg-transparent text-white hover:bg-white/10 cursor-pointer"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="wishlist-item-form"
            variant="gradient"
            className="flex-1 h-10 rounded-full cursor-pointer shadow-[0_3px_12px_rgba(109,40,217,0.25)]"
            disabled={!name.trim() || isLoading}
            loading={isLoading}
          >
            {itemToEdit ? "Save Changes" : "Add to Wishlist"}
          </Button>
        </div>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
