// apiClient.ts
// Unified typed API client for CMMS front-end (Next.js + React Query)

import {
  AssetDto,
  AssetForm,
  AssetSummary,
  PartDto,
  PartForm,
  PartSummary,
  WorkOrderDto,
  WorkOrderForm,
  OrgDto,
  UserDto,
} from "./types";

/* -------------------------------------------------------------------------- */
/* Shared Types                                                               */
/* -------------------------------------------------------------------------- */

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  statusCode: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

export type JsonRecord = Record<string, unknown>;

const API_BASE = "/api";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function buildHeaders(contentType: string | null = "application/json") {
  const headers: Record<string, string> = {};
  if (contentType) headers["Content-Type"] = contentType;
  // TODO: add Authorization header here when ready
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  let parsed: ApiResponse<T> | null = null;
  try {
    parsed = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new Error(`Invalid JSON response (status ${res.status})`);
  }

  if (!parsed) throw new Error("Empty API response");

  if (!parsed.success) {
    const message = parsed.message || `API Error (status ${parsed.statusCode})`;
    const status = parsed.statusCode || res.status;
    const err = new Error(message);
    (err as Error & { status?: number; payload?: unknown }).status = status;
    (err as Error & { status?: number; payload?: unknown }).payload = parsed;
    throw err;
  }

  return parsed.data as T;
}

/* -------------------------------------------------------------------------- */
/* Core HTTP Methods                                                          */
/* -------------------------------------------------------------------------- */

async function _get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    headers: buildHeaders(null),
  });
  return handleResponse<T>(res);
}

async function _post<T, P = undefined>(path: string, payload?: P): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: buildHeaders("application/json"),
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  return handleResponse<T>(res);
}

async function _patch<T, P = undefined>(path: string, payload?: P): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "PATCH",
    headers: buildHeaders("application/json"),
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  return handleResponse<T>(res);
}

async function _delete<T, P = undefined>(path: string, payload?: P): Promise<T> {
  const opts: RequestInit = {
    method: "DELETE",
    headers: buildHeaders(payload ? "application/json" : null),
  };
  if (payload !== undefined) opts.body = JSON.stringify(payload);
  const res = await fetch(`${API_BASE}${path}`, opts);
  return handleResponse<T>(res);
}

/* -------------------------------------------------------------------------- */
/* AssetApiClient                                                             */
/* -------------------------------------------------------------------------- */

export const AssetApiClient = {
  listAssets: (page = 1, pageSize = 10) =>
    _get<{ data: AssetDto[]; pagination?: PaginationMeta; sort?: JsonRecord }>(
      `/assets?page=${page}&pageSize=${pageSize}`
    ),

  getAsset: (id: string | number) => _get<AssetDto>(`/assets/${id}`),

  createAsset: (payload: AssetForm) => _post<AssetDto, AssetForm>(`/assets`, payload),

  updateAsset: (id: string | number, payload: Partial<AssetDto>) =>
    _patch<AssetDto, Partial<AssetDto>>(`/assets/${id}`, payload),

  deleteAsset: (id: string | number) =>
    _delete<{ id: number; name?: string }, undefined>(`/assets/${id}`),

  bulkDeleteAssets: (ids: (string | number)[]) =>
    _post<{ deletedCount: number; remainingCount?: number }, { ids: (string | number)[] }>(
      `/assets/bulk-delete`,
      { ids }
    ),

  bulkUpdateAssets: (payload: { ids: (string | number)[]; update: Partial<AssetDto> }) =>
    _patch<{ updatedCount: number; totalAssets?: number }, typeof payload>(
      `/assets/bulk-update`,
      payload
    ),

  searchAssets: (query: string) =>
    _get<AssetDto[]>(`/assets/search?q=${encodeURIComponent(query)}`),

  getAssetSummary: () => _get<AssetSummary>(`/assets/summary`),
};

/* -------------------------------------------------------------------------- */
/* PartApiClient                                                              */
/* -------------------------------------------------------------------------- */

export const PartApiClient = {
  listParts: (page = 1, pageSize = 10) =>
    _get<{ data: PartDto[]; pagination?: PaginationMeta }>(
      `/parts?page=${page}&pageSize=${pageSize}`
    ),

  getPart: (id: string | number) => _get<PartDto>(`/parts/${id}`),

  createPart: (payload: PartForm) => _post<PartDto, PartForm>(`/parts`, payload),

  updatePart: (id: string | number, payload: Partial<PartDto>) =>
    _patch<PartDto, Partial<PartDto>>(`/parts/${id}`, payload),

  deletePart: (id: string | number) =>
    _delete<{ id: number; name?: string }, undefined>(`/parts/${id}`),

  bulkDeleteParts: (ids: (string | number)[]) =>
    _post<{ deletedCount: number; remainingCount?: number }, { ids: (string | number)[] }>(
      `/parts/bulk-delete`,
      { ids }
    ),

  searchParts: (q: string) =>
    _get<PartDto[]>(`/parts/search?q=${encodeURIComponent(q)}`),

  getPartSummary: () => _get<PartSummary>(`/parts/summary`),
};

/* -------------------------------------------------------------------------- */
/* UserApiClient                                                              */
/* -------------------------------------------------------------------------- */

// export interface UserDto extends JsonRecord {
//   id: string | number;
//   name: string;
//   email: string;
//   role?: string;
// }

export const UserApiClient = {
  listUsers: (page = 1, pageSize = 20) =>
    _get<{ data: UserDto[]; pagination?: PaginationMeta }>(
      `/users?page=${page}&pageSize=${pageSize}`
    ),

  getUser: (id: string | number) => _get<UserDto>(`/users/${id}`),

  createUser: (payload: UserDto) => _post<UserDto, UserDto>(`/users`, payload),

  updateUser: (id: string | number, payload: Partial<UserDto>) =>
    _patch<UserDto, Partial<UserDto>>(`/users/${id}`, payload),

  deleteUser: (id: string | number) =>
    _delete<{ id: number }, undefined>(`/users/${id}`),
};

/* -------------------------------------------------------------------------- */
/* Organization API                                                           */
/* -------------------------------------------------------------------------- */

// export interface OrgDto extends JsonRecord {
//   name: string;
//   address?: string;
//   contactEmail?: string;
//   logoUrl?: string;
// }

export const OrgApiClient = {
  getProfile: () => _get<OrgDto>(`/organization/profile`),
  updateProfile: (payload: Partial<OrgDto>) =>
    _patch<OrgDto, Partial<OrgDto>>(`/organization/profile`, payload),
};

/* -------------------------------------------------------------------------- */
/* WorkOrderApiClient                                                         */
/* -------------------------------------------------------------------------- */

export const WorkOrderApiClient = {
  listWorkOrders: (page = 1, pageSize = 20) =>
    _get<{ data: WorkOrderDto[]; pagination?: PaginationMeta }>(
      `/work-orders?page=${page}&pageSize=${pageSize}`
    ),

  getWorkOrder: (id: string) => _get<WorkOrderDto>(`/work-orders/${id}`),

  createWorkOrder: (payload: WorkOrderForm) =>
    _post<WorkOrderDto, WorkOrderForm>(`/work-orders`, payload),

  updateWorkOrder: (id: string, payload: Partial<WorkOrderDto>) =>
    _patch<WorkOrderDto, Partial<WorkOrderDto>>(`/work-orders/${id}`, payload),

  deleteWorkOrder: (id: string) =>
    _delete<{ id: string }, undefined>(`/work-orders/${id}`),

  searchWorkOrders: (q: string) =>
    _get<WorkOrderDto[]>(`/work-orders/search?q=${encodeURIComponent(q)}`),
};

/* -------------------------------------------------------------------------- */
/* Validators                                                                 */
/* -------------------------------------------------------------------------- */

export const validateAssetForm = (
  form: Partial<AssetForm>
): { isValid: boolean; errors: Partial<Record<keyof AssetForm, string>> } => {
  const errors: Partial<Record<keyof AssetForm, string>> = {};
  if (!form.name?.trim()) errors.name = "Asset name is required";
  if (!form.location?.trim()) errors.location = "Location is required";
  if (!form.category?.trim()) errors.category = "Category is required";
  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validatePartForm = (
  form: Partial<PartForm>
): { isValid: boolean; errors: Partial<Record<keyof PartForm, string>> } => {
  const errors: Partial<Record<keyof PartForm, string>> = {};
  if (!form.name?.trim()) errors.name = "Part name is required";
  if (form.stockQty === undefined || form.stockQty === null)
    errors.stockQty = "Stock qty required";
  return { isValid: Object.keys(errors).length === 0, errors };
};

/* -------------------------------------------------------------------------- */
/* Export Object (Fix ESLint warning)                                         */
/* -------------------------------------------------------------------------- */

const ApiClients = {
  AssetApiClient,
  PartApiClient,
  UserApiClient,
  OrgApiClient,
  WorkOrderApiClient,
};

export default ApiClients;
