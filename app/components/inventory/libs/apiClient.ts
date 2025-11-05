

// -----------------------------------------
// CMMS: Asset API Client Interface
// -----------------------------------------
import { AssetDto, AssetForm } from "./types";

export interface AssetApiClientProps {
  /**
   * Get a paginated list of assets
   */
  listAssets: (
    page: number,
    pageSize: number
  ) => Promise<{ data: AssetDto[]; nextPage: boolean }>;

  /**
   * Get a single asset by ID
   */
  getAsset: (id: string | number) => Promise<AssetDto>;

  /**
   * Create a new asset
   */
  createAsset: (payload: AssetForm) => Promise<AssetDto>;

  /**
   * Update an existing asset
   */
  updateAsset: (
    id: string | number,
    payload: Partial<AssetDto>
  ) => Promise<AssetDto>;

  /**
   * Delete an asset
   */
  deleteAsset: (id: string | number) => Promise<void>;

  /**
   * Bulk delete assets
   */
  bulkDeleteAssets: (ids: (string | number)[]) => Promise<void>;

  /**
   * Search assets by name, tag, or location
   */
  searchAssets: (query: string) => Promise<AssetDto[]>;

  /**
   * Get asset summary stats
   */
  getAssetSummary: () => Promise<{
    total: number;
    active: number;
    faulty: number;
    underMaintenance: number;
    inactive: number;
    decommissioned: number;
  }>;
}

export const AssetApiClient: AssetApiClientProps = {
  listAssets: async (page, pageSize) => {
    const res = await fetch(`/api/assets?page=${page}&pageSize=${pageSize}`);
    return res.json();
  },
  getAsset: async (id) => {
    const res = await fetch(`/api/assets/${id}`);
    return res.json();
  },
  createAsset: async (payload) => {
    const res = await fetch(`/api/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  updateAsset: async (id, payload) => {
    const res = await fetch(`/api/assets/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Update failed: ${res.statusText}`);
    return res.json();
  },
  deleteAsset: async (id) => {
    const res =  await fetch(`/api/assets/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Bulk delete failed");
  return res.json();
  },
  bulkDeleteAssets: async (ids: (number | string)[]) => {
  const res = await fetch(`/api/assets/bulk-delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });

  if (!res.ok) throw new Error("Bulk delete failed");
  return res.json();
},

  searchAssets: async (query) => {
    const res = await fetch(`/api/assets/search?q=${encodeURIComponent(query)}`);
    return res.json();
  },
  getAssetSummary: async () => {
    const res = await fetch(`/api/assets/summary`);
    return res.json();
  },
};

// -----------------------------------------
// CMMS: Asset Validation Utility
// -----------------------------------------

export const validateAssetForm = (
  form: AssetForm
): { isValid: boolean; errors: Partial<Record<keyof AssetForm, string>> } => {
  const errors: Partial<Record<keyof AssetForm, string>> = {};
  if (!form.name?.trim()) errors.name = "Asset name is required";
  if (!form.location?.trim()) errors.location = "Location is required";
  if (!form.category?.trim()) errors.category = "Category is required";
  if (!form.status?.trim()) errors.status = "Status is required";
  if (!form.maintenanceType?.trim())
    errors.maintenanceType = "Maintenance type is required";
  if (!form.maintenanceFreq?.trim())
    errors.maintenanceFreq = "Maintenance frequency is required";

  if (form.installedDate && form.purchaseDate) {
    const installed = new Date(form.installedDate);
    const purchased = new Date(form.purchaseDate);
    if (installed < purchased) {
      errors.installedDate = "Installed date cannot be before purchase date";
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};



// -----------------------------------------
// CMMS: Parts API Client Interface
// -----------------------------------------

import { PartDto, PartForm } from "./types";

export interface PartApiClientProps {
  /**
   * Get a paginated list of parts
   */
  listParts: (
    page: number,
    pageSize: number
  ) => Promise<{ data: PartDto[]; nextPage: boolean }>;

  /**
   * Get a single part by ID
   */
  getPart: (id: string | number) => Promise<PartDto>;

  /**
   * Create a new part
   */
  createPart: (payload: PartForm) => Promise<PartDto>;

  /**
   * Update an existing part
   */
  updatePart: (
    id: string | number,
    payload: Partial<PartDto>
  ) => Promise<PartDto>;

  /**
   * Delete a part
   */
  deletePart: (id: string | number) => Promise<void>;

  /**
   * Bulk delete parts
   */
  bulkDeleteParts: (ids: (string | number)[]) => Promise<void>;

  /**
   * Search parts by name, code, or category
   */
  searchParts: (query: string) => Promise<PartDto[]>;

  /**
   * Get parts summary (optional)
   */
  getPartSummary: () => Promise<{
    total: number;
    available: number;
    lowStock: number;
    outOfStock: number;
  }>;
}

export const PartApiClient: PartApiClientProps = {
  listParts: async (page, pageSize) => {
    const res = await fetch(`/api/parts?page=${page}&pageSize=${pageSize}`);
    return res.json();
  },
  getPart: async (id) => {
    const res = await fetch(`/api/parts/${id}`);
    return res.json();
  },
  createPart: async (payload) => {
    const res = await fetch(`/api/parts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  updatePart: async (id, payload) => {
    const res = await fetch(`/api/parts/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Update failed: ${res.statusText}`);
    return res.json();
  },
  deletePart: async (id) => {
    await fetch(`/api/parts/${id}`, { method: "DELETE" });
  },
  bulkDeleteParts: async (ids) => {
    await fetch(`/api/parts/bulk-delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
  },
  searchParts: async (query) => {
    const res = await fetch(`/api/parts/search?q=${encodeURIComponent(query)}`);
    return res.json();
  },
  getPartSummary: async () => {
    const res = await fetch(`/api/parts/summary`);
    return res.json();
  },
};

// -----------------------------------------
// CMMS: Parts Validation Utility
// -----------------------------------------

export const validatePartForm = (
  form: PartForm
): { isValid: boolean; errors: Partial<Record<keyof PartForm, string>> } => {
  const errors: Partial<Record<keyof PartForm, string>> = {};

  if (!form.name?.trim()) errors.name = "Part name is required";
  if (!form.stockQty && form.stockQty !== 0)
    errors.stockQty = "Stock quantity is required";
  if (!form.location?.trim()) errors.location = "Location is required";

  const isValid = Object.keys(errors).length === 0;
  return { isValid, errors };
};