import { apiClient } from "./axios";
import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryLimitPayload,
} from "../types/category";

export const categoriesApi = {
  // Lecture
  findAll: () => apiClient.get<Category[]>("/categories").then((res) => res.data),
  findById: (id: number) =>
    apiClient.get<Category>(`/categories/${id}`).then((res) => res.data),
  // Écriture
  create: (payload: CreateCategoryPayload) =>
    apiClient.post<Category>("/categories", payload).then((res) => res.data),
  updateLimit: (id: number, payload: UpdateCategoryLimitPayload) =>
    apiClient.put<Category>(`/categories/${id}`, payload).then((res) => res.data),
  delete: (id: number) =>
    apiClient.delete<void>(`/categories/${id}`).then((res) => res.data),
};