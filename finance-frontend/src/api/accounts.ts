import { apiClient } from "./axios";
import type { Account, CreateAccountPayload, UpdateAccountPayload } from "../types/account";

export const accountsApi = {
  // Lecture
  findAll: () => apiClient.get<Account[]>("/accounts").then((res) => res.data),
  findById: (id: number) => apiClient.get<Account>(`/accounts/${id}`).then((res) => res.data),

  // Écriture
  create: (payload: CreateAccountPayload) =>
    apiClient.post<Account>("/accounts", payload).then((res) => res.data),
  update: (id: number, payload: UpdateAccountPayload) =>
    apiClient.put<Account>(`/accounts/${id}`, payload).then((res) => res.data),
  delete: (id: number) => apiClient.delete<void>(`/accounts/${id}`).then((res) => res.data),
};