"use client";

import { useEffect, useState } from "react";
import { Edit3, FolderOpen, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import adminApi from "@/lib/adminAxios";

interface Category {
  id: number;
  name: string;
  created_at: string;
}

export default function AdminCategoriesTable() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await adminApi.get<Category[]>("/admin/categories");

      setCategories(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateForm = () => {
    setEditingCategory(null);
    setName("");
    setShowForm(true);
  };

  const openEditForm = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingCategory(null);
    setName("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      toast.error("Category name is required");
      return;
    }

    if (trimmedName.length > 150) {
      toast.error("Category name cannot exceed 150 characters");
      return;
    }

    try {
      setSaving(true);

      if (editingCategory) {
        const response = await adminApi.put<Category>(
          `/admin/categories/${editingCategory.id}`,
          {
            name: trimmedName,
          },
        );

        setCategories((current) =>
          current.map((category) =>
            category.id === editingCategory.id ? response.data : category,
          ),
        );

        toast.success("Category updated successfully");
      } else {
        const response = await adminApi.post<Category>("/admin/categories", {
          name: trimmedName,
        });

        setCategories((current) => [response.data, ...current]);

        toast.success("Category created successfully");
      }

      closeForm();
    } catch (error: any) {
      console.error(error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Something went wrong");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(`Delete "${category.name}"?`);

    if (!confirmed) return;

    try {
      setDeletingId(category.id);

      await adminApi.delete(`/admin/categories/${category.id}`);

      setCategories((current) =>
        current.filter((item) => item.id !== category.id),
      );

      toast.success("Category deleted successfully");
    } catch (error: any) {
      console.error(error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Failed to delete category");
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center border-2 border-ink bg-white">
        <div className="flex items-center gap-3 text-sm text-stone">
          <Loader2 className="size-5 animate-spin text-ink" />
          Loading categories...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top action */}
      <div className="flex flex-col gap-4 border border-ink/15 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink">
            <FolderOpen className="size-4" />
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
              Tool categories
            </h2>

            <p className="text-sm text-stone">Organize your tool listings</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold text-ink">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </span>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:opacity-50"
          >
            <Plus className="size-4" />
            Add category
          </button>
        </div>
      </div>

      {/* Create / Edit form */}
      {showForm && (
        <div className="border-2 border-ink bg-white">
          <div className="flex items-center gap-3 border-b border-ink/10 bg-paper px-5 py-5 sm:px-6">
            <div className="flex size-10 items-center justify-center border border-ink/15 bg-white text-ink">
              <FolderOpen className="size-4" />
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                {editingCategory ? "Edit category" : "Create category"}
              </h2>

              <p className="text-sm text-stone">
                {editingCategory
                  ? "Update the category name below."
                  : "Add a new category for your tool listings."}
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <form onSubmit={handleSubmit}>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Category name
              </label>

              <div className="flex items-center gap-3 border border-ink/20 bg-paper/60 px-4 py-3 transition-colors focus-within:border-ink focus-within:bg-white">
                <FolderOpen className="pointer-events-none size-4 shrink-0 text-stone" />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={150}
                  placeholder="e.g. Power Tools"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-[#8A8983]"
                  autoFocus
                />
              </div>

              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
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

                  {editingCategory ? "Save changes" : "Create category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Empty state */}
      {categories.length === 0 ? (
        <div className="border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center border border-ink/15 bg-white text-stone">
            <FolderOpen className="size-5" />
          </div>

          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            No categories yet
          </h3>

          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-stone">
            Create your first tool category to start organizing your listings.
          </p>

          <button
            type="button"
            onClick={openCreateForm}
            className="mt-6 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
          >
            <Plus className="size-4" />
            Add category
          </button>
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden overflow-x-auto border-2 border-ink bg-white lg:block">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-ink bg-paper text-left">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                    ID
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                    Category
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                    Created
                  </th>

                  <th className="px-4 py-3 text-right text-xs font-semibold text-stone">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b border-ink/10 transition-colors last:border-0 hover:bg-paper/50"
                  >
                    <td className="px-4 py-4">
                      <span className="text-xs font-semibold text-stone">
                        #{category.id}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                          <FolderOpen className="size-4" />
                        </div>

                        <div>
                          <span className="text-sm font-semibold text-ink">
                            {category.name}
                          </span>

                          <p className="mt-0.5 text-xs text-stone">
                            Tool category
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="text-sm text-graphite">
                        {new Date(category.created_at).toLocaleDateString()}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(category)}
                          className="inline-flex items-center gap-1.5 border border-ink/25 bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink"
                        >
                          <Edit3 className="size-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          disabled={deletingId === category.id}
                          className="inline-flex items-center gap-1.5 border border-rust/40 bg-white px-3 py-2 text-xs font-semibold text-rust transition-colors hover:bg-rust/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === category.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="grid gap-4 lg:hidden">
            {categories.map((category) => (
              <div
                key={category.id}
                className="border border-ink/15 bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                    <FolderOpen className="size-4" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-ink">
                      {category.name}
                    </h3>

                    <p className="mt-0.5 text-xs text-stone">
                      ID #{category.id}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-ink/10 pt-4">
                  <p className="text-xs text-stone">Created</p>

                  <p className="mt-1 text-sm font-medium text-ink">
                    {new Date(category.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => openEditForm(category)}
                    className="flex flex-1 items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
                  >
                    <Edit3 className="size-4" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
                    disabled={deletingId === category.id}
                    className="flex flex-1 items-center justify-center gap-2 border-2 border-rust bg-transparent px-4 py-2.5 text-sm font-semibold text-rust transition-colors hover:bg-rust hover:text-paper disabled:opacity-50"
                  >
                    {deletingId === category.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
