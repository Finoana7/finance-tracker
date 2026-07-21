import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import type { Transaction } from "../../types/transaction";

interface Props {
  transactions: Transaction[];
}

export default function TransactionTable({ transactions }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500 bg-slate-50 border-b border-slate-200">
            <th className="font-medium px-4 py-3">Date</th>
            <th className="font-medium px-4 py-3">Category</th>
            <th className="font-medium px-4 py-3">Note</th>
            <th className="font-medium px-4 py-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === "INCOME";
            return (
              <tr key={tx.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{tx.transactionDate}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    {isIncome
                      ? <ArrowUpRight size={15} className="text-emerald-500" />
                      : <ArrowDownLeft size={15} className="text-red-500" />}
                    {tx.categoryName}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{tx.note || "—"}</td>
                <td className={`px-4 py-3 text-right font-mono font-medium whitespace-nowrap ${isIncome ? "text-emerald-600" : "text-red-600"}`}>
                  {isIncome ? "+" : "−"}
                  {tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} €
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}