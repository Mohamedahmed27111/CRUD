export interface Item {
  id: string;
  name: string;
  description: string;
  category: string;
  status: "active" | "inactive" | "archived";
  createdAt: string;
  updatedAt: string;
}

export type SortField = "name" | "category" | "status" | "createdAt";
export type SortOrder = "asc" | "desc";

export interface Category {
  id: string;
  name: string;
  createdAt: string;
}

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}
