import { Wallet, PiggyBank, Banknote, Trash2, Pencil } from "lucide-react";
import type { Account, AccountType } from "../../types/account";

interface Props {
  account: Account;
  onDelete: (id: number) => void;
  onEdit: (account: Account) => void;
}

const typeConfig: Record<AccountType, { label: string; icon: typeof Wallet; color: string }> = {
  CHECKING: { label: "Checking", icon: Wallet, color: "bg-blue-50 text-blue-600" },
  SAVINGS: { label: "Savings", icon: PiggyBank, color: "bg-emerald-50 text-emerald-600" },
  CASH: { label: "Cash", icon: Banknote, color: "bg-amber-50 text-amber-600" },
};

export default function AccountCard({ account, onDelete, onEdit }: Props) {
  const { label, icon: Icon, color } = typeConfig[account.type];

  const handleDelete = () => {
    if (confirm(`Delete "${account.name}"? This cannot be undone.`)) {
      onDelete(account.id);
    }
  };

  return (
    <div className="group bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={20} />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
          <button
            onClick={() => onEdit(account)}
            className="text-slate-400 hover:text-indigo-600 transition-colors"
            aria-label="Edit account"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            className="text-slate-400 hover:text-red-600 transition-colors"
            aria-label="Delete account"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-500 mb-1">{label}</p>
      <p className="font-semibold text-slate-900 mb-3">{account.name}</p>

      <p className="text-2xl font-bold text-slate-900 font-mono tracking-tight">
        {account.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })} €
      </p>
    </div>
  );
}