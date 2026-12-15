"use client";

import { useEffect, useState } from "react";
import {
  Edit3,
  Hammer,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";
import { imageUrl } from "@/lib/utils";

// TOOL

interface Tool {
  id: number;
  tool_name: string;
  description: string;
  brand: string;
  condition: string;
  rental_price_per_day: string | number;
  location: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  status: "pending" | "approved" | "rejected";
  tool_image?: string;
  category_id: number;
}

// CATEGORY

interface Category {
  id: number;
  name: string;
}

// PROPS

interface OwnerToolsProps {
  ownerId: number;
}

// FORM

interface ToolForm {
  tool_name: string;
  description: string;
  brand: string;
  condition: string;
  rental_price_per_day: string;
  location: string;
  category_id: string;
}

// COMPONENT

export default function OwnerTools({ ownerId }: OwnerToolsProps) {
  const [tools, setTools] = useState<Tool[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTool, setEditingTool] = useState<Tool | null>(null);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [form, setForm] = useState<ToolForm>({
    tool_name: "",
    description: "",
    brand: "",
    condition: "",
    rental_price_per_day: "",
    location: "",
    category_id: "",
  });

  const [image, setImage] = useState<File | null>(null);

  // IMAGE URL

  const getImageUrl = (toolImage?: string) => {
    if (!toolImage) return null;

    if (toolImage.startsWith("http")) {
      return toolImage;
    }

    return imageUrl(toolImage);
  };

  // FETCH TOOLS

  const fetchTools = async () => {
    try {
      setLoading(true);

      const response = await api.get<Tool[]>(`/owner/tools/${ownerId}`);

      setTools(response.data || []);
    } catch (error) {
      console.error("Failed to load tools:", error);
      toast.error("Failed to load your tools");
    } finally {
      setLoading(false);
    }
  };

  // FETCH CATEGORIES

  const fetchCategories = async () => {
    try {
      const response = await api.get<Category[]>("/owner/category-name");

      setCategories(response.data || []);
    } catch (error) {
      console.error("Failed to load categories:", error);
      toast.error("Failed to load categories");
    }
  };

  // INITIAL LOAD

  useEffect(() => {
    if (!ownerId) return;

    fetchTools();
    fetchCategories();
  }, [ownerId]);

  // RESET FORM

  const resetForm = () => {
    setForm({
      tool_name: "",
      description: "",
      brand: "",
      condition: "",
      rental_price_per_day: "",
      location: "",
      category_id: "",
    });

    setImage(null);
    setEditingTool(null);
  };

  // OPEN CREATE FORM

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  // OPEN EDIT FORM

  const openEditForm = (tool: Tool) => {
    setEditingTool(tool);

    setForm({
      tool_name: tool.tool_name,
      description: tool.description,
      brand: tool.brand,
      condition: tool.condition,
      rental_price_per_day: String(tool.rental_price_per_day),
      location: tool.location,
      category_id: String(tool.category_id),
    });

    setImage(null);
    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    resetForm();
  };

  // INPUT CHANGE

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // IMAGE CHANGE

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImage(e.target.files?.[0] ?? null);
  };

  // SUBMIT

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // VALIDATION
    if (!form.tool_name.trim()) {
      toast.error("Tool name is required");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Description is required");
      return;
    }

    if (!form.brand.trim()) {
      toast.error("Brand is required");
      return;
    }

    if (!form.condition.trim()) {
      toast.error("Condition is required");
      return;
    }

    if (!form.rental_price_per_day) {
      toast.error("Rental price is required");
      return;
    }

    const rentalPrice = Number(form.rental_price_per_day);

    if (!Number.isFinite(rentalPrice) || rentalPrice <= 0) {
      toast.error("Rental price must be greater than 0");
      return;
    }

    if (!form.location.trim()) {
      toast.error("Location is required");
      return;
    }

    if (!form.category_id) {
      toast.error("Please select a category");
      return;
    }

    const categoryId = Number(form.category_id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      toast.error("Please select a valid category");
      return;
    }

    // Length limits from the API
    if (form.tool_name.trim().length > 150) {
      toast.error("Tool name must be at most 150 characters");
      return;
    }

    if (form.brand.trim().length > 100) {
      toast.error("Brand must be at most 100 characters");
      return;
    }

    if (form.location.trim().length > 255) {
      toast.error("Location must be at most 255 characters");
      return;
    }

    // Image: required on create; JPG, PNG or WEBP up to 2 MB
    if (!editingTool && !image) {
      toast.error("Please upload a tool image");
      return;
    }

    if (image) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) {
        toast.error("Image must be a JPG, PNG or WEBP file");
        return;
      }

      if (image.size > 2 * 1024 * 1024) {
        toast.error("Image must be 2 MB or smaller");
        return;
      }
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("tool_name", form.tool_name.trim());
      formData.append("description", form.description.trim());
      formData.append("brand", form.brand.trim());
      formData.append("condition", form.condition.trim());
      formData.append("rental_price_per_day", String(rentalPrice));
      formData.append("location", form.location.trim());
      formData.append("category_id", String(categoryId));

      if (image) {
        // Backend expects the field name "myfile"
        formData.append("myfile", image);
      }

      // UPDATE

      if (editingTool) {
        const response = await api.put<Tool>(
          `/owner/updatetool/${editingTool.id}`,
          formData,
        );

        setTools((current) =>
          current.map((tool) =>
            tool.id === editingTool.id ? response.data : tool,
          ),
        );

        toast.success("Tool updated successfully");
      }

      // CREATE
      else {
        const response = await api.post<Tool>(
          `/owner/createtool/${ownerId}`,
          formData,
        );

        setTools((current) => [response.data, ...current]);

        toast.success("Tool added successfully. Waiting for admin approval.");
      }

      setShowForm(false);
      resetForm();
    } catch (error: any) {
      const message = error?.response?.data?.message;

      console.error("Tool save error:", error?.response?.data ?? error);

      if (Array.isArray(message)) {
        toast.error(message.join(", "));
      } else {
        toast.error(message || "Something went wrong");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tool: Tool) => {
    try {
      setDeletingId(tool.id);

      await api.delete(`/owner/deletetool/${tool.id}`);

      setTools((current) => current.filter((item) => item.id !== tool.id));

      toast.success("Tool deleted successfully", {
        style: {
          background: "#C1502E",
          color: "#F3EFE7",
          border: "none",
        },
      });
    } catch (error: any) {
      console.error("Delete tool error:", error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Failed to delete tool");
      }
    } finally {
      setDeletingId(null);
    }
  };

  // LOADING

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="size-7 animate-spin text-rust" />
      </div>
    );
  }

  // RENDER

  return (
    <div className="space-y-5">
      {/* PAGE HEADER */}

      <section className="relative overflow-hidden border-2 border-ink bg-white px-5 py-6 sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
              My tools
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-7 text-graphite sm:text-base">
              Manage your listed tools, update information and track approval
              status.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex shrink-0 items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
          >
            <Plus className="size-4" />
            Add tool
          </button>
        </div>
      </section>

      {/* SUMMARY */}

      <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/15 bg-white px-4 py-3">
        <p className="text-sm font-semibold text-ink">
          {tools.length} {tools.length === 1 ? "tool" : "tools"} listed
        </p>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 border border-ochre/50 bg-ochre/20 px-2.5 py-1 text-xs font-semibold text-ink">
            <span className="size-1.5 rounded-full bg-ochre" />
            {tools.filter((tool) => tool.status === "pending").length} Pending
          </span>

          <span className="inline-flex items-center gap-1.5 border border-sage/40 bg-sage/10 px-2.5 py-1 text-xs font-semibold text-sage">
            <span className="size-1.5 rounded-full bg-sage" />
            {tools.filter((tool) => tool.status === "approved").length} Approved
          </span>

          <span className="inline-flex items-center gap-1.5 border border-rust/40 bg-rust/10 px-2.5 py-1 text-xs font-semibold text-rust">
            <span className="size-1.5 rounded-full bg-rust" />
            {tools.filter((tool) => tool.status === "rejected").length} Rejected
          </span>
        </div>
      </div>

      {/* FORM */}

      {showForm && (
        <section className="border-2 border-ink bg-white">
          <div className="flex items-start justify-between gap-3 border-b border-ink/10 bg-paper px-5 py-4 sm:px-6">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink">
                {editingTool ? (
                  <Edit3 className="size-4" />
                ) : (
                  <Plus className="size-4" />
                )}
              </div>

              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                  {editingTool ? "Edit tool" : "Add a new tool"}
                </h2>

                <p className="mt-0.5 text-sm text-stone">
                  {editingTool
                    ? "Update your tool information."
                    : "Add a new tool to your rental collection."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
              className="flex size-9 shrink-0 items-center justify-center border border-ink/15 bg-white text-stone transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
            >
              <X className="size-4.5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
            <div className="grid gap-5 md:grid-cols-2">
              {/* TOOL NAME */}

              <FormField label="Tool name">
                <input
                  name="tool_name"
                  value={form.tool_name}
                  onChange={handleChange}
                  placeholder="e.g. Bosch Professional Drill"
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                />
              </FormField>

              {/* BRAND */}

              <FormField label="Brand">
                <input
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  placeholder="e.g. Bosch"
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                />
              </FormField>

              {/* CONDITION */}

              <FormField label="Condition">
                <input
                  name="condition"
                  value={form.condition}
                  onChange={handleChange}
                  placeholder="e.g. Excellent"
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                />
              </FormField>

              {/* RENTAL PRICE */}

              <FormField label="Rental price per day">
                <input
                  name="rental_price_per_day"
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.rental_price_per_day}
                  onChange={handleChange}
                  placeholder="500"
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                />
              </FormField>

              {/* LOCATION */}

              <FormField label="Location">
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Dhaka"
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                />
              </FormField>

              {/* CATEGORY */}

              <FormField label="Category">
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={String(category.id)}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            {/* DESCRIPTION */}

            <FormField label="Description">
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the tool, its features and suitable use..."
                className="w-full border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white resize-none leading-6"
              />
            </FormField>

            {/* IMAGE */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Tool image
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-6 py-8 text-center transition-colors hover:border-ink focus-within:border-ink">
                <div className="mb-3 flex size-11 items-center justify-center border border-ink/15 bg-white text-ink">
                  <ImageIcon className="size-5" />
                </div>

                {image ? (
                  <>
                    <p className="text-sm font-semibold text-ink">
                      {image.name}
                    </p>

                    <p className="mt-1 text-xs text-stone">
                      {(image.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-ink">
                      Click to upload an image
                    </p>

                    <p className="mt-1 text-xs text-stone">
                      JPG, JPEG, PNG or WEBP • Max 2MB
                    </p>
                  </>
                )}

                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            </div>

            {/* ACTIONS */}

            <div className="flex flex-col-reverse gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="border-2 border-ink/25 bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 className="size-4 animate-spin" />}

                {editingTool ? "Save changes" : "Add tool"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* EMPTY STATE */}

      {tools.length === 0 ? (
        <section className="border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center border border-ink/15 bg-white text-ink">
            <Hammer className="size-5" />
          </div>

          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            No tools yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone">
            You have not added any tools yet. Add your first tool to start
            renting through ToolShare.
          </p>

          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
          >
            <Plus className="size-4" />
            Add tool
          </button>
        </section>
      ) : (
        /* TOOLS GRID */

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              deleting={deletingId === tool.id}
              onEdit={() => openEditForm(tool)}
              onDelete={() => handleDelete(tool)}
              getImageUrl={getImageUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// FORM FIELD
function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-ink">
        {label}
      </label>

      {children}
    </div>
  );
}

// TOOL CARD
function ToolCard({
  tool,
  deleting,
  onEdit,
  onDelete,
  getImageUrl,
}: {
  tool: Tool;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  getImageUrl: (toolImage?: string) => string | null;
}) {
  const imageUrl = getImageUrl(tool.tool_image);

  return (
    <article className="group flex flex-col border border-ink/15 bg-white transition-colors hover:border-ink">
      {/* IMAGE */}

      <div className="relative aspect-[16/10] overflow-hidden border-b border-ink/10 bg-paper">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={tool.tool_name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-stone">
            <ImageIcon className="size-10" />
          </div>
        )}

        <div className="absolute left-3 top-3 bg-white">
          <StatusBadge status={tool.status} />
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 border border-ink/15 bg-white px-2.5 py-1 text-xs font-semibold text-ink">
          <MapPin className="size-3 text-rust" />
          {tool.location}
        </div>
      </div>

      {/* CONTENT */}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-[family-name:var(--font-display)] text-lg font-bold text-ink">
              {tool.tool_name}
            </h3>

            <p className="mt-0.5 text-sm text-stone">{tool.brand}</p>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-[family-name:var(--font-display)] text-lg font-bold text-rust">
              ৳{Number(tool.rental_price_per_day).toLocaleString()}
            </p>

            <p className="text-xs text-stone">per day</p>
          </div>
        </div>

        {/* META */}

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="border border-ink/12 bg-paper/50 px-2.5 py-1 text-xs font-medium text-graphite">
            Condition: {tool.condition}
          </span>

          <span className="border border-ink/12 bg-paper/50 px-2.5 py-1 text-xs font-medium text-graphite">
            Category ID: {tool.category_id}
          </span>
        </div>

        {/* DESCRIPTION */}

        <p className="mt-4 line-clamp-3 text-sm leading-6 text-graphite">
          {tool.description}
        </p>

        {/* ACTIONS */}

        <div className="mt-auto grid grid-cols-2 gap-2 border-t border-ink/10 pt-4">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            <Edit3 className="size-4" />
            Edit
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-2 border-2 border-rust bg-rust px-3 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-transparent hover:text-rust disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

// STATUS BADGE
function StatusBadge({ status }: { status: Tool["status"] }) {
  const styles: Record<Tool["status"], string> = {
    pending: "border-ochre/50 bg-ochre/20 text-ink",
    approved: "border-sage/40 bg-sage/10 text-sage",
    rejected: "border-rust/40 bg-rust/10 text-rust",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
