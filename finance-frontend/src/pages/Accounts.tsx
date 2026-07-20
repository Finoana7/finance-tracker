import { useEffect, useState } from "react";
import { Plus, Wallet } from "lucide-react";
import { accountsApi } from "../api/accounts";
import type { Account, AccountType, UpdateAccountPayload } from "../types/account";
import AccountCard from "../components/account/AccountCard";
import Loading from "../components/common/Loading";
import EditAccountModal from "../components/account/EditAccountModal";

export default function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Account | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("CHECKING");
  const [balance, setBalance] = useState("0");
  const [submitting, setSubmitting] = useState(false);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const data = await accountsApi.findAll();
      setAccounts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load accounts");
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await accountsApi.create({ name, type, balance: Number(balance) });
      setName("");
      setBalance("0");
      setType("CHECKING");
      await loadAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create account");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (id: number, data: UpdateAccountPayload) => {
    await accountsApi.update(id, data);
    await loadAccounts();
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await accountsApi.delete(id);
      await loadAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot delete this account");
    }
  };

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Accounts</h1>
            <p className="text-slate-500 text-sm mt-1">
              {accounts.length} account{accounts.length !== 1 ? "s" : ""} · Total balance{" "}
              <span className="font-semibold text-slate-700">
                {totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })} €
              </span>
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* New account form */}
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-5 mb-8 flex flex-wrap items-end gap-4"
        >
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Account name
            </label>
            <input
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter your account name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Type</label>
            <select
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
            >
              <option value="CHECKING">Checking</option>
              <option value="SAVINGS">Savings</option>
              <option value="CASH">Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Starting balance
            </label>
            <input
              className="w-32 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              type="number"
              step="0.01"
              min="0"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
            />
          </div>

          <button
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            type="submit"
            disabled={submitting}
          >
            <Plus size={16} />
            {submitting ? "Adding..." : "Add account"}
          </button>
        </form>

        {/* Accounts grid */}
        {loading ? (
          <Loading />
        ) : accounts.length === 0 ? (
          <div className="text-center py-16 bg-white border border-dashed border-slate-300 rounded-xl">
            <Wallet className="mx-auto text-slate-300 mb-3" size={32} />
            <p className="text-slate-500 text-sm">No accounts yet — add your first one above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <AccountCard key={account.id} account={account} onDelete={handleDelete} onEdit={setEditing} />
            ))}
          </div>
        )}

        {accounts.map((account) => (
          <AccountCard
            key={account.id}
            account={account}
            onDelete={handleDelete}
            onEdit={setEditing}
          />
        ))}

        {editing && (
          <EditAccountModal
            account={editing}
            onClose={() => setEditing(null)}
            onSave={handleUpdate}
          />
        )}

      </div>
    </div>
  );
}