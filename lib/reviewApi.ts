import api from "@/lib/axios";

export interface Review {
  review_id: number;
  order_id: number;
  rating: number;
  review: string | null;
  created_at: string;
  updated_at: string;
  renter?: {
    renterId: number;
    fullName: string;
    profileImage?: string | null;
  };
  tool?: {
    id: number;
    tool_name: string;
    tool_image?: string | null;
  };
}

export interface CreateReviewPayload {
  orderId: number;
  toolId: number;
  rating: number;
  review?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  review?: string;
}

// POST /reviews (renter)
export async function createReview(
  payload: CreateReviewPayload,
): Promise<Review> {
  const response = await api.post<Review>("/reviews", payload);
  return response.data;
}

// GET /reviews/:id (public)
export async function getReview(id: number): Promise<Review> {
  const response = await api.get<Review>(`/reviews/${id}`);
  return response.data;
}

// PATCH /reviews/:id (renter, own review)
export async function updateReview(
  id: number,
  payload: UpdateReviewPayload,
): Promise<Review> {
  const response = await api.patch<Review>(`/reviews/${id}`, payload);
  return response.data;
}

// DELETE /reviews/:id (renter, own review)
export async function deleteReview(id: number): Promise<void> {
  await api.delete(`/reviews/${id}`);
}

/*
 * The API has no "list my reviews" or "list a tool's reviews" route, so we
 * remember which review belongs to which order + tool in localStorage and
 * load each one with GET /reviews/:id.
 */
const STORAGE_KEY = "renter_reviews";

export function reviewKey(orderId: number, toolId: number) {
  return `${orderId}:${toolId}`;
}

export function getSavedReviewIds(): Record<string, number> {
  if (typeof window === "undefined") return {};

  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

export function saveReviewId(key: string, reviewId: number | null) {
  if (typeof window === "undefined") return;

  const saved = getSavedReviewIds();

  if (reviewId === null) {
    delete saved[key];
  } else {
    saved[key] = reviewId;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Ignore localStorage errors
  }
}

export function getErrorMessage(err: unknown, fallback: string) {
  const message = (err as { response?: { data?: { message?: unknown } } })
    ?.response?.data?.message;

  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string") return message;
  return fallback;
}
