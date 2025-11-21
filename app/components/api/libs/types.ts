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
  status: "",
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
  linkedAssets: [],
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
  reserved: number;
  defective: number;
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



// -----------------------------------------
// CMMS: Work Order Extended Types
// -----------------------------------------

/**
 * WorkOrderForm
 * Frontend version of WorkOrderDto used for UI forms (e.g., WorkOrderModal)
 * Includes local-only fields like temporary form arrays and booleans.
 */
export interface WorkOrderForm extends Omit<WorkOrderDto, "id"> {
  /** Temporary form-only ID used before saving */
  id?: string;
  /** Whether form is dirty (edited) */
  isDirty?: boolean;
  /** Whether all tabs have been completed */
  isComplete?: boolean;
  /** Internal error state for validation */
  errors?: Partial<Record<keyof WorkOrderDto, string>>;
}

/**
 * Helper: Default empty form initializer for a new Work Order
 * Used when creating or resetting the WorkOrderModal
 */
export const defaultWorkOrderForm = (): WorkOrderForm => ({
  id: `TEMP-WO-${Date.now()}`,
  title: "",
  type: "",
  category: "",
  status: "Pending",
  priority: "Medium",
  requestedBy: "",
  requestedDate: new Date().toISOString(),
  location: "",
  facility: "",
  section: "",
  assets: [],
  description: "",
  checklist: "",
  permits: [],
  approvalPersonnel: [],
  startDate: undefined,
  endDate: undefined,
  duration: "",
  completionDate: undefined,
  plannedDowntime: false,
  downtimeDuration: "",
  scheduleMethod: "",
  linkedPM: "",
  newPmStartDate: undefined,
  newPmInterval: undefined,
  newPmIntervalUnit: "",
  newPmEndDate: undefined,
  assignedPersonnel: [],
  shiftAssigned: "",
  supervisor: "",
  externalContractor: "",
  consumableTools: "",
  parts: [],
  completionNoteReq: false,
  actualLabourHourReq: false,
  supervisorApprovalReq: false,
  certificateReq: false,
  certificateSignatory: [],
  isDirty: false,
  isComplete: false,
  errors: {},
});

export interface AssetRef {
  id: string;
  name: string;
  number?: string;
  location?: string;
  status?: string;
}

export interface PartRef {
  id: string;
  name: string;
  qty: number;
  uom?: string;
}

export interface CertificateSignatory {
  id: string;
  name: string;
  role?: string;
  priority?: number; // order of approval
  approved?: boolean;
  signedAt?: string;
  signatureImage?: string;
}


export interface WorkOrderDto {
  id: string;
  title: string;
  type: string;
  category: string;
  status: string;
  priority: string;
  requestedBy: string;
  requestedDate?: string;
  location: string;
  facility?: string;
  section?: string;
  assets: AssetRef[];
  description?: string;
  checklist?: string;
  permits: string[];
  approvalPersonnel: string[];
  startDate?: string;
  endDate?: string;
  duration?: string;
  completionDate?: string;
  plannedDowntime: boolean;
  downtimeDuration?: string;
  scheduleMethod?: string;
  linkedPM?: string;
  newPmStartDate?: string;
  newPmInterval?: number;
  newPmIntervalUnit?: string;
  newPmEndDate?: string;
  assignedPersonnel: string[];
  shiftAssigned?: string;
  supervisor?: string;
  externalContractor?: string;
  consumableTools?: string;
  parts: PartRef[];
  completionNoteReq: boolean;
  actualLabourHourReq: boolean;
  supervisorApprovalReq: boolean;
  certificateReq: boolean;
  certificateSignatory: CertificateSignatory[];
}


export interface UserDto {
  id: string | number;
  name: string;
  email: string;
  role?: string;
  number?: string;
  category?: string;
  status?: AssetStatus | string;
  facility?: string;
  section: string;
  location?: string;
  images?: Upload[];
  documents?: Upload[];
  lastUpdated?: string;
  
}

export interface OrgDto {
   id: string | number; 
  name: string;
  address?: string;
  email?: string;
  logoUrl?: string;
    lastUpdated: string;
}

export interface OrgForm extends OrgDto {
  id: string | number; // ensure editable string in forms
}

export const orgDefaultForm: OrgForm = {
  id: "",
  name: "",
  email:"",
  lastUpdated: "",
};



// Form type extends DTO but allows easier editing
export interface UserForm extends UserDto {
  id: string | number; // ensure editable string in forms
}

export const userDefaultForm: UserForm = {
  id: "",
  number: "",
  name: "",
  category: "",
  email:"",
  status: "Active",
  facility: "",
  section: "",
  location: "",
  images: [], // new field for multiple image URLs
  documents: [],
  lastUpdated: "",
};