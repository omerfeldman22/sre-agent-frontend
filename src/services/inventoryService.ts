import apiClient from "./apiClient";
import type { InventoryItem } from "../types";

export async function getInventory(): Promise<InventoryItem[]> {
  const { data } = await apiClient.get<InventoryItem[]>("/inventory");
  return data;
}

export async function getInventoryByProductId(
  productId: string
): Promise<InventoryItem> {
  const { data } = await apiClient.get<InventoryItem>(
    `/inventory/${productId}`
  );
  return data;
}
