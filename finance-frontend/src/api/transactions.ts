import { apiClient } from "./axios";
import type { Transaction, CreateTransactionPayload } from "../types/transaction";

export const transactionsApi = {
  findByAccount: (accountId: number) =>
    apiClient.get<Transaction[]>(`/accounts/${accountId}/transactions`).then((res) => res.data),
  create: (accountId: number, payload: CreateTransactionPayload) =>
    apiClient.post<Transaction>(`/accounts/${accountId}/transactions`, payload).then((res) => res.data),
};