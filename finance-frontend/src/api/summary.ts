import { apiClient } from "./axios";
import type { MonthlySummary } from "../types/summary";

export const summaryApi = {
  // month au format "yyyy-MM" (ex. "2026-07")
  getMonthly: (accountId: number, month: string) =>
    apiClient
      .get<MonthlySummary>(`/accounts/${accountId}/summary`, { params: { month } })
      .then((res) => res.data),
};