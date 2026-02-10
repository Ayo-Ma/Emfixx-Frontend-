/* eslint-disable @typescript-eslint/no-explicit-any */
// org/lib/endpoints.ts
import { apiFetch } from "./apiClient";

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type WorkOrderListItem = {
  id: string;
  workOrderNumber: string;
  title: string;
  status: string;
  priority: string;
};

export type Paginated<T> = {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
};

export const WorkOrdersApi = {
  list: (params?: {
    status?: string;
    priority?: string;
    pageNumber?: number;
    pageSize?: number;
  }) => {
    const qs = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === "") return;
      qs.set(k, String(v));
    });

    const query = qs.toString() ? `?${qs.toString()}` : "";
    return apiFetch<ApiEnvelope<Paginated<WorkOrderListItem>>>(
      `/api/work-orders${query}`,
      { method: "GET" }
    );
  },

  getById: (id: string) =>
    apiFetch<ApiEnvelope<any>>(`/api/work-orders/${id}`, {
      method: "GET",
    }),
};
