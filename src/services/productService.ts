import apiClient from "./apiClient";
import type { Product, PaginatedResponse } from "../types";

export async function getProducts(params?: {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResponse<Product>> {
  const { data } = await apiClient.get<PaginatedResponse<Product>>("/products", {
    params,
  });
  return data;
}

export async function getProductById(id: string): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/products/${id}`);
  return data;
}

export async function getProductCategories(): Promise<string[]> {
  const { data } = await apiClient.get<string[]>("/products/categories");
  return data;
}
