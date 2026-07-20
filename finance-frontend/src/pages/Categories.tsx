import { useEffect, useState } from "react";
import { Plus, Tag } from "lucide-react";
import { categoriesApi } from "../api/categories";
import type { Category, UpdateCategoryLimitPayload } from "../types/category";
import CategoryCard from "../components/category/CategoryCard";
import EditCategoryModal from "../components/category/EditCategoryModal";
import Loading from "../components/common/Loading";

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [limit, setLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState<Category | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await categoriesApi.findAll();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await categoriesApi.create({
        name,
        monthlyLimit: limit.trim() === "" ? null : Number(limit),
      });
      setName("");
      setLimit("");
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await categoriesApi.delete(id);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot delete this category");
    }
  };

  const handleUpdate = async (id: number, data: UpdateCategoryLimitPayload) => {
    await categoriesApi.updateLimit(id, data);
    await loadCategories();
  };

  const withLimit = categories.filter(
    (c) => c.monthlyLimit != null && c.monthlyLimit > 0
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Categories</h1>
            <p className="text-slate-500 text-sm mt-1">
              {categories.length} categor{categories.length !== 1 ? "ies" : "y"} ·{" "}
              {withLimit} with a monthly limit
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 mb-8 flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Category name</label>
            <input
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g. Food, Transport, Salary"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Monthly limit <span className="text-slate-400">(optional)</span>
            </label>
            <input
              className="w-40 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              type="number"
              step="0.01"
              min="0"
              placeholder="No limit"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
          </div>

          <button className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50" type="submit" disabled={submitting}>
            <Plus size={16} />
            {submitting ? "Adding..." : "Add category"}
          </button>
        </form>

        {loading ? (
          <Loading />
        ) : categories.length === 0 ? (
          <div className="text-center py-16 bg-white border border-dashed border-slate-300 rounded-xl">
            <Tag className="mx-auto text-slate-300 mb-3" size={32} />
            <p className="text-slate-500 text-sm">No categories yet — add your first one above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} onDelete={handleDelete} onEdit={setEditing} />
            ))}
          </div>
        )}
      </div>

      {editing && (
        <EditCategoryModal category={editing} onClose={() => setEditing(null)} onSave={handleUpdate} />
      )}
    </div>
  );
}