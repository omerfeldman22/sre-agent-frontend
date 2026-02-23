import apiClient from "./apiClient";
import type {
  Order,
  CreateOrderRequest,
  PaginatedResponse,
  OrderStatus,
} from "../types";

export async function getOrders(params?: {
  status?: OrderStatus;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResponse<Order>> {
  const { data } = await apiClient.get<PaginatedResponse<Order>>("/orders", {
    params,
  });
  return data;
}

export async function getOrderById(id: string): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/orders/${id}`);
  return data;
}

export async function createOrder(order: CreateOrderRequest): Promise<Order> {
  const { data } = await apiClient.post<Order>("/orders", order);
  return data;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note?: string
): Promise<Order> {
  const { data } = await apiClient.patch<Order>(`/orders/${id}/status`, {
    status,
    note,
  });
  return data;
}
