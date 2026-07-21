import type { CategorySummary } from "../../types/summary";

interface Props {
  item: CategorySummary;
}

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2 });

export default function CategoryLimitBar({ item }: Props) {
  const hasLimit = item.limit != null && item.limit > 0;
  const pct = item.percentUsed ?? 0;
  const over = hasLimit && pct > 100;
  const near = hasLimit && !over && pct >= 80;

  const barColor = over ? "bg-red-500" : near ? "bg-amber-500" : "bg-indigo-500";
  const width = Math.min(pct, 100); // la barre plafonne à 100 %, le texte dit la vérité

  return (
    <div className="py-3">
      <div className="flex items-center justify-between mb-1.5 text-sm">
        <span className="font-medium text-slate-700">{item.categoryName}</span>
        <span className="font-mono text-slate-600">
          {fmt(item.spent)} €
          {hasLimit && <span className="text-slate-400"> / {fmt(item.limit!)} €</span>}
        </span>
      </div>

      {hasLimit ? (
        <>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${width}%` }} />
          </div>
          <div className="mt-1 text-xs">
            {over ? (
              <span className="text-red-600 font-medium">Over limit — {pct.toFixed(0)}% used</span>
            ) : (
              <span className="text-slate-400">{pct.toFixed(0)}% used</span>
            )}
          </div>
        </>
      ) : (
        <div className="text-xs text-slate-400">No limit set</div>
      )}
    </div>
  );
}