"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Map, X } from "lucide-react";
import { toast } from "sonner";
import { Backdrop } from "@/components/ui/Backdrop";
import { ModalPanel } from "@/components/ui/ModalPanel";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateRoadmapMutation,
  useUpdateRoadmapMutation,
} from "../services/roadmap.service";
import { IRoadmapResource } from "../types/roadmap.types";
import {
  getRoadmapApiErrorMessage,
  isValidRoadmapUrl,
} from "../utils/roadmap.utils";

interface RoadmapFormModalProps {
  resourceToEdit?: IRoadmapResource | null;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  url?: string;
  general?: string;
}

export function RoadmapFormModal({
  resourceToEdit,
  onClose,
}: RoadmapFormModalProps) {
  const isEditing = Boolean(resourceToEdit);

  const [title, setTitle] = useState(resourceToEdit?.title ?? "");
  const [url, setUrl] = useState(resourceToEdit?.url ?? "");
  const [errors, setErrors] = useState<FormErrors>({});

  const titleInputRef = useRef<HTMLInputElement>(null);

  const [createRoadmap, { isLoading: isCreating }] = useCreateRoadmapMutation();
  const [updateRoadmap, { isLoading: isUpdating }] = useUpdateRoadmapMutation();

  const isSubmitting = isCreating || isUpdating;

  useEffect(() => {
    const t = setTimeout(() => titleInputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, isSubmitting]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    const trimmedUrl = url.trim();
    const nextErrors: FormErrors = {};

    if (!trimmedTitle) {
      nextErrors.title = "Page title is required.";
    }
    if (!trimmedUrl) {
      nextErrors.url = "Website URL is required.";
    } else if (!isValidRoadmapUrl(trimmedUrl)) {
      nextErrors.url = "Enter a valid URL starting with http:// or https://";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    try {
      if (isEditing && resourceToEdit) {
        await updateRoadmap({
          id: resourceToEdit.id,
          data: {
            title: trimmedTitle,
            url: trimmedUrl,
          },
        }).unwrap();
        toast.success("Roadmap updated.");
      } else {
        await createRoadmap({
          title: trimmedTitle,
          url: trimmedUrl,
        }).unwrap();
        toast.success("Roadmap added.");
      }
      onClose();
    } catch (err) {
      setErrors({
        general: getRoadmapApiErrorMessage(
          err,
          isEditing ? "Couldn't update roadmap." : "Couldn't add roadmap.",
        ),
      });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={() => !isSubmitting && onClose()}>
      <ModalPanel className="max-w-md my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0e0e16]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Map className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="text-white text-sm font-semibold leading-none">
              {isEditing ? "Edit Roadmap" : "Add Roadmap"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="h-8 w-8 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5 text-white/60" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
          {errors.general && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
            >
              {errors.general}
            </div>
          )}

          <FormField
            id="roadmap-title"
            label="Page Title"
            required
            error={errors.title}
          >
            <Input
              ref={titleInputRef}
              id="roadmap-title"
              placeholder="e.g. Frontend Developer Roadmap"
              value={title}
              maxLength={120}
              error={errors.title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
            />
          </FormField>

          <FormField
            id="roadmap-url"
            label="Website URL"
            required
            error={errors.url}
          >
            <Input
              id="roadmap-url"
              type="url"
              placeholder="https://roadmap.sh/frontend"
              value={url}
              maxLength={2048}
              error={errors.url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (errors.url) {
                  setErrors((prev) => ({ ...prev, url: undefined }));
                }
              }}
            />
          </FormField>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 cursor-pointer"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              className="flex-1 h-10 cursor-pointer"
              loading={isSubmitting}
            >
              {isEditing ? "Save Changes" : "Add Roadmap"}
            </Button>
          </div>
        </form>
      </ModalPanel>
    </Backdrop>,
    document.body,
  );
}
