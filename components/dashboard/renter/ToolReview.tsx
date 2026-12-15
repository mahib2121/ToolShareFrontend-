"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createReview,
  deleteReview,
  getErrorMessage,
  getReview,
  getSavedReviewIds,
  Review,
  reviewKey,
  saveReviewId,
  updateReview,
} from "@/lib/reviewApi";

const MAX_LENGTH = 1000;

// STAR DISPLAY / PICKER
export function StarRating({
  value,
  onChange,
  size = "size-4",
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: string;
}) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div
      className="flex items-center gap-0.5"
      onMouseLeave={() => setHovered(0)}
      role={onChange ? "radiogroup" : undefined}
      aria-label={onChange ? "Rating" : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const icon = (
          <Star
            className={`${size} ${
              star <= shown ? "fill-ochre text-ochre" : "text-stone/40"
            }`}
          />
        );

        if (!onChange) return <span key={star}>{icon}</span>;

        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange(star)}
            className="p-0.5"
          >
            {icon}
          </button>
        );
      })}
    </div>
  );
}

export default function ToolReview({
  orderId,
  toolId,
}: {
  orderId: number;
  toolId: number;
}) {
  const key = reviewKey(orderId, toolId);

  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");

  // LOAD SAVED REVIEW
  useEffect(() => {
    const reviewId = getSavedReviewIds()[key];

    if (!reviewId) {
      setLoading(false);
      return;
    }

    getReview(reviewId)
      .then(setReview)
      .catch((err) => {
        // Deleted elsewhere: forget it
        if (err?.response?.status === 404) saveReviewId(key, null);
      })
      .finally(() => setLoading(false));
  }, [key]);

  const startEditing = () => {
    setRating(review?.rating ?? 0);
    setText(review?.review ?? "");
    setEditing(true);
  };

  const handleSave = async () => {
    if (rating < 1) {
      toast.error("Please choose a rating from 1 to 5 stars.");
      return;
    }

    const trimmed = text.trim();

    try {
      setSaving(true);

      const saved = review
        ? await updateReview(review.review_id, {
            rating,
            review: trimmed,
          })
        : await createReview({
            orderId,
            toolId,
            rating,
            review: trimmed || undefined,
          });

      saveReviewId(key, saved.review_id);
      setReview({ ...review, ...saved });
      setEditing(false);

      toast.success(review ? "Review updated" : "Thanks for your review!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to save your review."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!review) return;

    try {
      setDeleting(true);
      await deleteReview(review.review_id);

      saveReviewId(key, null);
      setReview(null);
      setConfirmDelete(false);

      toast.success("Review deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to delete your review."));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-xs text-stone">
        <Loader2 className="size-3.5 animate-spin" />
        Loading review...
      </div>
    );
  }

  // FORM (create or edit)
  if (editing) {
    return (
      <div className="space-y-3 border-t border-ink/10 bg-white p-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-ink">
            {review ? "Edit your review" : "Rate this tool"}
          </p>

          <StarRating value={rating} onChange={setRating} size="size-5" />
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_LENGTH}
          rows={3}
          placeholder="How did the tool work for you? (optional)"
          className="w-full resize-none border border-ink/20 bg-paper/60 px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-stone">
            {text.length}/{MAX_LENGTH}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className="border border-ink/25 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:opacity-50"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" />}
              {review ? "Save changes" : "Submit review"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // NO REVIEW YET
  if (!review) {
    return (
      <div className="border-t border-ink/10 px-3 py-2">
        <button
          type="button"
          onClick={startEditing}
          className="flex items-center gap-1.5 text-xs font-semibold text-rust transition-colors hover:text-ink"
        >
          <Star className="size-3.5" />
          Write a review
        </button>
      </div>
    );
  }

  // EXISTING REVIEW
  return (
    <div className="space-y-2 border-t border-ink/10 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StarRating value={review.rating} />
          <span className="text-xs font-semibold text-ink">Your review</span>
        </div>

        {confirmDelete ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-stone">Delete?</span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1 font-semibold text-rust hover:underline disabled:opacity-50"
            >
              {deleting && <Loader2 className="size-3 animate-spin" />}
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
              className="font-semibold text-ink hover:underline"
            >
              No
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={startEditing}
              aria-label="Edit review"
              className="p-1 text-stone transition-colors hover:text-ink"
            >
              <Pencil className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Delete review"
              className="p-1 text-stone transition-colors hover:text-rust"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {review.review && (
        <p className="text-sm leading-6 text-graphite">{review.review}</p>
      )}
    </div>
  );
}
