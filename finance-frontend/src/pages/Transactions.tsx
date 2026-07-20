import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { accountsApi } from "../api/accounts";
import { categoriesApi } from "../api/categories";
import { transactionsApi } from "../api/transactions";
import { getApiErrorMessage } from "../api/error";
import type { Account } from "../types/account";
import type { Category } from "../types/category";
import type { Transaction, TransactionType } from "../types/transaction";
import TransactionTable from "../components/transaction/TransactionTable";
import WarningToast from "../components/common/WarningToast";
import Loading from "../components/common/Loading";

// Date du jour au format yyyy-MM-dd, en heure locale (pas UTC)
const todayLocal = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export default function Transactions() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [loadingTx, setLoadingTx] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  // Formulaire
  const [categoryId, setCategoryId] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayLocal());
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Comptes + catégories : une seule fois
  useEffect(() => {
    (async () => {
      setLoadingMeta(true);
      try {
        const [accs, cats] = await Promise.all([
          accountsApi.findAll(),
          categoriesApi.findAll(),
        ]);
        const accList = Array.isArray(accs) ? accs : [];
        const catList = Array.isArray(cats) ? cats : [];
        setAccounts(accList);
        setCategories(catList);
        if (accList.length > 0) setSelectedAccountId(accList[0].id);
        if (catList.length > 0) setCategoryId(String(catList[0].id));
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load data"));
      } finally {
        setLoadingMeta(false);
      }
    })();
  }, []);

  const loadTransactions = async (accountId: number) => {
    setLoadingTx(true);
    try {
      const data = await transactionsApi.findByAccount(accountId);
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load transactions"));
      setTransactions([]);
    } finally {
      setLoadingTx(false);
    }
  };

  // Recharge la liste quand on change de compte
  useEffect(() => {
    if (selectedAccountId != null) loadTransactions(selectedAccountId);
  }, [selectedAccountId]);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) ?? null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAccountId == null) return;
    setError(null);
    setSubmitting(true);
    try {
      const created = await transactionsApi.create(selectedAccountId, {
        categoryId: Number(categoryId),
        amount: Number(amount),
        type,
        transactionDate: date,
        note: note.trim() === "" ? null : note.trim(),
      });

      // Règle 4 : dépassement de limite → avertissement, mais transaction acceptée
      if (created.categoryLimitExceeded) {
        setWarning(`Heads up — this expense puts "${created.categoryName}" over its monthly limit.`);
      }

      setAmount("");
      setNote("");

      // Rafraîchit la liste + les soldes (le solde du compte a bougé)
      await loadTransactions(selectedAccountId);
      const accs = await accountsApi.findAll();
      setAccounts(Array.isArray(accs) ? accs : []);
    } catch (err) {
      // ex. solde insuffisant (409) → message backend lisible via le helper
      setError(getApiErrorMessage(err, "Failed to create transaction"));
    } finally {
      setSubmitting(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
          <p className="text-slate-500 text-sm mt-1">Log income and expenses per account.</p>
        </div>

        {accounts.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
            You need an account first.{" "}
            <Link to="/accounts" className="text-indigo-600 font-medium hover:underline">Create one →</Link>
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
            You need a category first.{" "}
            <Link to="/categories" className="text-indigo-600 font-medium hover:underline">Create one →</Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-5 py-4 mb-6">
              <div className="flex items-center gap-3">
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
              {selectedAccount && (
                <div className="text-right">
                  <p className="text-xs text-slate-400">Current balance</p>
                  <p className="text-lg font-bold text-slate-900 font-mono">
                    {selectedAccount.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })} €
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Type</label>
                <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Category</label>
                <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Amount</label>
                <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" type="number" step="0.01" min="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Date</label>
                <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Note <span className="text-slate-400">(optional)</span></label>
                <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. Groceries" />
              </div>

              <div className="sm:col-span-2 lg:col-span-5">
                <button type="submit" disabled={submitting} className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50">
                  <Plus size={16} />
                  {submitting ? "Saving..." : "Add transaction"}
                </button>
              </div>
            </form>

            {loadingTx ? (
              <Loading />
            ) : transactions.length === 0 ? (
              <div className="text-center py-16 bg-white border border-dashed border-slate-300 rounded-xl text-sm text-slate-500">
                No transactions yet for this account.
              </div>
            ) : (
              <TransactionTable transactions={transactions} />
            )}
          </>
        )}
      </div>

      {warning && <WarningToast message={warning} onClose={() => setWarning(null)} />}
    </div>
  );
}