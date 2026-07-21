import { Tag, Pencil, Trash2 } from "lucide-react";
import type { Category } from "../../types/category";

interface Props {
  category: Category;
  onDelete: (id: number) => void;
  onEdit: (category: Category) => void;
}

export default function CategoryCard({ category, onDelete, onEdit }: Props) {
  const handleDelete = () => {
    if (confirm(`Delete "${category.name}"? This cannot be undone.`)) {
      onDelete(category.id);
    }
  };

  const hasLimit = category.monthlyLimit != null && category.monthlyLimit > 0;

  return (
    <div className="group bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-violet-50 text-violet-600">
          <Tag size={20} />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
          <button onClick={() => onEdit(category)} className="text-slate-400 hover:text-indigo-600 transition-colors" aria-label="Edit category">
            <Pencil size={16} />
          </button>
          <button onClick={handleDelete} className="text-slate-400 hover:text-red-600 transition-colors" aria-label="Delete category">
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      <p className="font-semibold text-slate-900 mb-1">{category.name}</p>
      {hasLimit ? (
        <p className="text-sm text-slate-500">
          Monthly limit:{" "}
          <span className="font-medium text-slate-700 font-mono">
            {category.monthlyLimit!.toLocaleString("en-US", { minimumFractionDigits: 2 })} €
          </span>
        </p>
      ) : (
        <p className="text-sm text-slate-400">No monthly limit</p>
      )}
    </div>
  );
}