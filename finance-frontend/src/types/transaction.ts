export type TransactionType = "INCOME" | "EXPENSE";

export interface Transaction {
  id: number;
  accountId: number;
  categoryId: number;
  categoryName: string;
  amount: number;
  type: TransactionType;
  transactionDate: string; // yyyy-MM-dd
  note: string | null;
  createdAt: string;
  categoryLimitExceeded: boolean; // vrai seulement dans la réponse d'un POST
  accountBalanceAfter: number;
}

export interface CreateTransactionPayload {
  categoryId: number;
  amount: number; // toujours positif ; le sens vient du type
  type: TransactionType;
  transactionDate: string; // yyyy-MM-dd
  note: string | null;
}