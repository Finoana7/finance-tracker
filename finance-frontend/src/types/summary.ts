export interface CategorySummary {
  categoryId: number;
  categoryName: string;
  spent: number;
  limit: number | null;       // null = pas de limite
  percentUsed: number | null; // null = pas de limite
}

export interface MonthlySummary {
  accountId: number;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  categorySummary: CategorySummary[];
}