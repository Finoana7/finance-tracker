import { useState } from "react";
import { X } from "lucide-react";
import type { Category, UpdateCategoryLimitPayload } from "../../types/category";

interface Props {
  category: Category;
  onClose: () => void;
  onSave: (id: number, data: UpdateCategoryLimitPayload) => Promise<void>;
}

export default function EditCategoryModal({ category, onClose, onSave }: Props) {
  const [limit, setLimit] = useState(
    category.monthlyLimit != null ? String(category.monthlyLimit) : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSave(category.id, {
        monthlyLimit: limit.trim() === "" ? null : Number(limit),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update limit");
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-semibold text-slate-900">Edit monthly limit</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-5">
          Category: <span className="font-medium text-slate-700">{category.name}</span>
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Monthly limit <span className="text-slate-400">(optional)</span>
            </label>
            <input
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              type="number"
              step="0.01"
              min="0"
              placeholder="Leave empty for no limit"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={onClose} className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50">
              {submitting ? "Saving..." : "Save limit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}