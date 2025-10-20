// components/inventory/types.ts
export type Spec = {
  id?: string; // for client-side keys
  type: string;
  value: string;
  unit?: string;
};

export type AssetDto = {
  id: string | number;
  assetNumber?: string; // optional custom ID field
  name: string;
  status?: "Active" | "Inactive" | string;
  type?: string;
  facility?: string;
  location?: string;
  manufacturer?: string;
  modelNo?: string;
  serial?: string;
  documents?: string[]; // uploaded file URLs
  parts?: string[]; // part names or IDs
  specs?: Spec[];
};

export type PartDto = {
  id: string | number;
  name: string;
  location: string;
  partNumber?: string;
  stockQty: number;
  unit?: string;
  status?: string;
  linkedAssets?: string[]; // asset names or ids
  documents?: string[];
  specs?: Spec[];
};

