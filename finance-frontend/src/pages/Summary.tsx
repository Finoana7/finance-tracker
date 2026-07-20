import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, TrendingDown, Scale } from "lucide-react";
import { accountsApi } from "../api/accounts";
import { summaryApi } from "../api/summary";
import { getApiErrorMessage } from "../api/error";
import type { Account } from "../types/account";
import type { MonthlySummary } from "../types/summary";
import CategoryLimitBar from "../components/category/CategoryLimitBar";
import Loading from "../components/common/Loading";

// Mois courant au format yyyy-MM (heure locale)
const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2 });

export default function Summary() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [month, setMonth] = useState(currentMonth());

  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoadingMeta(true);
      try {
        const accs = await accountsApi.findAll();
        const list = Array.isArray(accs) ? accs : [];
        setAccounts(list);
        if (list.length > 0) setSelectedAccountId(list[0].id);
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load accounts"));
      } finally {
        setLoadingMeta(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (selectedAccountId == null || !month) return;
    (async () => {
      setLoadingSummary(true);
      setError(null);
      try {
        const data = await summaryApi.getMonthly(selectedAccountId, month);
        setSummary(data);
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load summary"));
        setSummary(null);
      } finally {
        setLoadingSummary(false);
      }
    })();
  }, [selectedAccountId, month]);

  if (loadingMeta) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-4xl mx-auto px-8 py-10"><Loading /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Monthly summary</h1>
          <p className="text-slate-500 text-sm mt-1">Income, expenses and spending per category.</p>
        </div>

        {accounts.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
            You need an account first.{" "}
            <Link to="/accounts" className="text-indigo-600 font-medium hover:underline">Create one →</Link>
          </div>
        ) : (
          <>
            {/* Contrôles compte + mois */}
            <div className="flex flex-wrap items-center gap-4 bg-white border border-slate-200 rounded-xl px-5 py-4 mb-6">
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-500">Account</label>
                <select
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={selectedAccountId ?? ""}
                  onChange={(e) => setSelectedAccountId(Number(e.target.value))}
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-500">Month</label>
                <input
                  type="month"
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            {loadingSummary ? (
              <Loading />
            ) : summary ? (
              <>
                {/* Cartes totaux */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 text-emerald-600 mb-2">
                      <TrendingUp size={18} />
                      <span className="text-sm font-medium">Income</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 font-mono">{fmt(summary.totalIncome)} €</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 text-red-600 mb-2">
                      <TrendingDown size={18} />
                      <span className="text-sm font-medium">Expenses</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 font-mono">{fmt(summary.totalExpense)} €</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 text-slate-600 mb-2">
                      <Scale size={18} />
                      <span className="text-sm font-medium">Net balance</span>
                    </div>
                    <p className={`text-2xl font-bold font-mono ${summary.netBalance < 0 ? "text-red-600" : "text-slate-900"}`}>
                      {fmt(summary.netBalance)} €
                    </p>
                  </div>
                </div>

                {/* Répartition par catégorie */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <h2 className="font-semibold text-slate-900 mb-1">Spending by category</h2>
                  <p className="text-xs text-slate-400 mb-3">Expenses only, for the selected month.</p>
                  {summary.categorySummary.length === 0 ? (
                    <p className="text-sm text-slate-400 py-6 text-center">No expenses recorded this month.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {summary.categorySummary.map((item) => (
                        <CategoryLimitBar key={item.categoryId} item={item} />
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}