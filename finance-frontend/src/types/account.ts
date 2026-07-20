export type AccountType = "CHECKING" | "SAVINGS" | "CASH";

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountPayload {
  name: string;
  type: AccountType;
  balance: number;
}

export interface UpdateAccountPayload {
  name: string;
  type: AccountType;
}