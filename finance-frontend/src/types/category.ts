export interface Category {
  id: number;
  name: string;
  monthlyLimit: number | null; // null = pas de limite
}

export interface CreateCategoryPayload {
  name: string;
  monthlyLimit: number | null;
}

export interface UpdateCategoryLimitPayload {
  monthlyLimit: number | null;
}