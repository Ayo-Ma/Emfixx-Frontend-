// -----------------------------------------
// CMMS: Shared Types for Assets & Parts
// -----------------------------------------

export type Spec = {
  id?: number; // for client-side keys
  type: string;
  value: string;
  unit?: string;
};

export type Linked = {
  id: number; // for client-side keys
  name: string;
  number: string;
};
export type Upload = {
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
};

// -----------------------------------------
// 🏭 ASSET TYPES
// -----------------------------------------

export type AssetStatus = "Active" | "Under Maintenance" | "Inactive" | "Fualty" | "Decommissioned";

export interface AssetDto {
  id: number;
  number?: string;
  name: string;
  category?: string;
  status?: AssetStatus | string;
  facility?: string;
  section: string;
  location?: string;
  manufacturer?: string;
  supplier?: string;
  modelNo?: string;
  serial?: string;
  purchaseDate?: string;
  installedDate?: string;
  lastServiceDate?: string;
  nextServiceDate?: string;
  assignedTo?: string;
  installedBy?: string;
  maintenanceType?: string;
  maintenanceFreq?: string;
  criticality?: string;
  images?: Upload[];
  documents?: Upload[];
  parts: Linked[];
  specs?: Spec[];
  lastUpdated?: string;
}

// Form type extends DTO but allows easier editing
export interface AssetForm extends AssetDto {
  id: number; // ensure editable string in forms
}

export const assetDefaultForm: AssetForm = {
  id: 0,
  number: "",
  name: "",
  category: "",
  status: "Active",
  facility: "",
  section: "",
  location: "",
  manufacturer: "",
  supplier: "",
  modelNo: "",
  serial: "",
  purchaseDate: "",
  installedDate: "",
  lastServiceDate: "",
  nextServiceDate: "",
  assignedTo: "",
  installedBy: "",
  maintenanceType: "",
  maintenanceFreq: "",
  criticality: "",
  images: [], // new field for multiple image URLs
  documents: [],
  parts: [{id: 0, name: "", number: ""}],
  specs: [],
  lastUpdated: "",
};


// Optional: dashboard summary type
export type AssetSummary = {
  total: number;
  active: number;
  underMaintenance: number;
  inactive: number;
  decommissioned: number;
};

// -----------------------------------------
// 📦 PART TYPES
// -----------------------------------------

export type PartStatus = "Available" | "Low Stock" | "Out of Stock";

export interface PartDto {
  id: number;
  name: string;
  category?: string;
  status?: PartStatus | string;
  facility?: string;
  section: string;
  shelfNumber: string;
  location?: string;
  manufacturer?: string;
  supplier?: string; // Make / Supplier
  modelNo?: string;
  serial?: string;
  purchaseDate?: string; // ISO date
  installedDate?: string; // New field
  number?: string;
  stockQty: number;
  reorderLevel?: number;
  unit?: string;
  cost?: number;
  currency?:string;
  images?: Upload[]; // e.g. ["url1", "url2", "url3"]
  linkedAssets?: Linked[]; // asset names or IDs
  documents?: Upload [];
  specs?: Spec[];
  lastUpdated?: string;
}

// Form type extends DTO but allows easier editing
export interface PartForm extends PartDto {
  id: number; // ensure editable string in forms
}

export const partDefaultForm: PartDto = {
  id: 0,
  name: "",
  category: "",
  status: "Available",
  facility: "",
  section: "",
  shelfNumber: "",
  location: "",
  manufacturer: "",
  supplier: "",
  modelNo: "",
  serial: "",
  purchaseDate: "",
  installedDate: "",
  number: "",
  stockQty: 0,
  reorderLevel: 0,
  unit: "",
  cost: 0,
  currency: "NGN",
  images: [], // multiple image URLs
  linkedAssets: [{id: 0, name: "", number: ""}],
  documents: [],
  specs: [],
  lastUpdated: "",
};


// Optional: dashboard summary type
export type PartSummary = {
  total: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
};

// -----------------------------------------
// ✅ TYPE GUARDS (Runtime Validation)
// -----------------------------------------

/**
 * Checks if an object is a valid AssetDto
 */
export function isAssetDto(obj: unknown): obj is AssetDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    "id" in o &&
    "name" in o &&
    typeof o.name === "string" &&
    (o.status === undefined ||
      ["Active", "Under Maintenance", "Inactive"].includes(
        o.status as string
      ))
  );
}

/**
 * Checks if an object is a valid PartDto
 */
export function isPartDto(obj: unknown): obj is PartDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    "id" in o &&
    "name" in o &&
    "stockQty" in o &&
    typeof o.stockQty === "number" &&
    (o.status === undefined ||
      ["Available", "Low Stock", "Out of Stock"].includes(o.status as string))
  );
}

/**
 * Checks if a list is an array of AssetDto
 */
export function isAssetDtoArray(arr: unknown): arr is AssetDto[] {
  return Array.isArray(arr) && arr.every((item) => isAssetDto(item));
}

/**
 * Checks if a list is an array of PartDto
 */
export function isPartDtoArray(arr: unknown): arr is PartDto[] {
  return Array.isArray(arr) && arr.every((item) => isPartDto(item));
}
