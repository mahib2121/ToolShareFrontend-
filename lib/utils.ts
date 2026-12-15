export { cn } from "cn"

// Format a payment deadline like "14 Dec, 3:00 PM".
export function formatDeadline(value: string) {
  const date = new Date(value);
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day}, ${time}`;
}

// Resolve a stored image value to a URL. New uploads are full Vercel Blob
// URLs; older rows still hold a bare filename served from the API's /uploads.
export function imageUrl(value?: string | null, fallback = "/placeholder.png") {
  if (!value) return fallback;
  if (value.startsWith("http")) return value; // Vercel Blob
  return `${process.env.NEXT_PUBLIC_API_URL}/uploads/${value.replace(/^\/?uploads\//, "")}`;
}
