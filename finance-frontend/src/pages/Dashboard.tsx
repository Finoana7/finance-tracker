import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, ArrowLeftRight, TrendingUp, TrendingDown, Scale } from "lucide-react";
import { accountsApi } from "../api/accounts";
import { transactionsApi } from "../api/transactions";
import { summaryApi } from "../api/summary";
import { getApiErrorMessage } from "../api/error";
import type { Account } from "../types/account";
import type { Transaction } from "../types/transaction";
import type { MonthlySummary } from "../types/summary";
import TransactionTable from "../components/transaction/TransactionTable";
import Loading from "../components/common/Loading";

const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2 });

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);

  const [loadingMeta, setLoadingMeta] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const month = currentMonth();

  // Comptes : une fois. Sert au global (compteur + total soldes) et au sélecteur.
  useEffect(() => {
    (async () => {
      setLoadingMeta(true);
      try {
        const accs = await accountsApi.findAll();
        const list = Array.isArray(accs) ? accs : [];
        setAccounts(list);
        if (list.length > 0) setSelectedAccountId(list[0].id);
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load dashboard"));
      } finally {
        setLoadingMeta(false);
      }
    })();
  }, []);

  // Détail du compte sélectionné : summary du mois + dernières transactions.
  useEffect(() => {
    if (selectedAccountId == null) return;
    (async () => {
      setLoadingDetail(true);
      setError(null);
      try {
        const [sum, txs] = await Promise.all([
          summaryApi.getMonthly(selectedAccountId, month),
          transactionsApi.findByAccount(selectedAccountId),
        ]);
        setSummary(sum);
        const list = Array.isArray(txs) ? txs : [];
        // 5 plus récentes par date d'ajout
        const sorted = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setRecent(sorted.slice(0, 5));
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load account details"));
        setSummary(null);
        setRecent([]);
      } finally {
        setLoadingDetail(false);
      }
    })();
  }, [selectedAccountId, month]);

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  if (loadingMeta) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto px-8 py-10"><Loading /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of your finances.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {accounts.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
            No accounts yet.{" "}
            <Link to="/accounts" className="text-indigo-600 font-medium hover:underline">Create your first account →</Link>
          </div>
        ) : (
          <>
            {/* Bandeau global : gratuit avec les comptes déjà chargés */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-indigo-600 mb-2">
                  <Wallet size={18} />
                  <span className="text-sm font-medium">Total balance</span>
                </div>
                <p className="text-2xl font-bold text-slate-900 font-mono">{fmt(totalBalance)} €</p>
                <p className="text-xs text-slate-400 mt-1">
                  across {accounts.length} account{accounts.length !== 1 ? "s" : ""}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex items-center gap-2 text-slate-600 mb-2">
                  <ArrowLeftRight size={18} />
                  <span className="text-sm font-medium">Quick links</span>
                </div>
                <div className="flex gap-3 mt-auto text-sm">
                  <Link to="/transactions" className="text-indigo-600 font-medium hover:underline">Add transaction</Link>
                  <Link to="/summary" className="text-indigo-600 font-medium hover:underline">Full summary</Link>
                </div>
              </div>
            </div>

            {/* Sélecteur de compte pour la partie détaillée */}
            <div className="flex items-center gap-3 mb-6">
              <label className="text-sm text-slate-500">Viewing</label>
              <select
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={selectedAccountId ?? ""}
                onChange={(e) => setSelectedAccountId(Number(e.target.value))}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
              <span className="text-sm text-slate-400">· this month</span>
            </div>

            {loadingDetail ? (
              <Loading />
            ) : (
              <>
                {/* Totaux du mois pour le compte sélectionné */}
                {summary && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center gap-2 text-emerald-600 mb-2">
                        <TrendingUp size={18} /><span className="text-sm font-medium">Income</span>
                      </div>
                      <p className="text-xl font-bold text-slate-900 font-mono">{fmt(summary.totalIncome)} €</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center gap-2 text-red-600 mb-2">
                        <TrendingDown size={18} /><span className="text-sm font-medium">Expenses</span>
                      </div>
                      <p className="text-xl font-bold text-slate-900 font-mono">{fmt(summary.totalExpense)} €</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center gap-2 text-slate-600 mb-2">
                        <Scale size={18} /><span className="text-sm font-medium">Net</span>
                      </div>
                      <p className={`text-xl font-bold font-mono ${summary.netBalance < 0 ? "text-red-600" : "text-slate-900"}`}>
                        {fmt(summary.netBalance)} €
                      </p>
                    </div>
                  </div>
                )}

                {/* Dernières transactions du compte */}
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900">Recent transactions</h2>
                  <Link to="/transactions" className="text-sm text-indigo-600 font-medium hover:underline">View all →</Link>
                </div>
                {recent.length === 0 ? (
                  <div className="text-center py-12 bg-white border border-dashed border-slate-300 rounded-xl text-sm text-slate-500">
                    No transactions yet for this account.
                  </div>
                ) : (
                  <TransactionTable transactions={recent} />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}