// -----------------------------------------
// CMMS: Shared Types (reused)
// -----------------------------------------

export type Spec = {
  id?: number;
  type: string;
  value: string;
  unit?: string;
};

export type Linked = {
  id: number;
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
// ORG: BASE TYPES
// -----------------------------------------

export interface SectionDto {
  id: number;
  name: string;
  code?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubFacilityDto {
  id: number;
  name: string;
  code?: string;
  description?: string;
  sections: SectionDto[];
  images?: Upload[];
  documents?: Upload[];
  createdAt?: string;
  updatedAt?: string;
}

export interface FacilityDto {
  id: number;
  name: string;
  code?: string;
  description?: string;
  sections: SectionDto[];
  subFacilities: SubFacilityDto[];
  images?: Upload[];
  documents?: Upload[];
  createdAt?: string;
  updatedAt?: string;
}

export interface LocationDto {
  id: number;
  name: string;
  code?: string;
  address?: string;
  description?: string;
  facilities: FacilityDto[];
  images?: Upload[];
  documents?: Upload[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizationDto {
  id: number;
  name: string;
  code?: string;
  description?: string;
  locations: LocationDto[];
  images?: Upload[];
  documents?: Upload[];
  createdAt?: string;
  updatedAt?: string;
}

// -----------------------------------------
// FORM TYPES (Editable Versions)
// -----------------------------------------

export interface SectionForm extends SectionDto {
  id: number;
}

export interface SubFacilityForm extends SubFacilityDto {
  id: number;
  sections: SectionForm[];
}

export interface FacilityForm extends FacilityDto {
  id: number;
  sections: SectionForm[];
  subFacilities: SubFacilityForm[];
}

export interface LocationForm extends LocationDto {
  id: number;
  facilities: FacilityForm[];
}

export interface OrganizationForm extends OrganizationDto {
  id: number;
  locations: LocationForm[];
}

// -----------------------------------------
// DEFAULT FORM VALUES
// -----------------------------------------

export const sectionDefaultForm: SectionForm = {
  id: 0,
  name: "",
  code: "",
  description: "",
  createdAt: "",
  updatedAt: ""
};

export const subFacilityDefaultForm: SubFacilityForm = {
  id: 0,
  name: "",
  code: "",
  description: "",
  sections: [],
  images: [],
  documents: [],
  createdAt: "",
  updatedAt: ""
};

export const facilityDefaultForm: FacilityForm = {
  id: 0,
  name: "",
  code: "",
  description: "",
  sections: [],
  subFacilities: [],
  images: [],
  documents: [],
  createdAt: "",
  updatedAt: ""
};

export const locationDefaultForm: LocationForm = {
  id: 0,
  name: "",
  code: "",
  address: "",
  description: "",
  facilities: [],
  images: [],
  documents: [],
  createdAt: "",
  updatedAt: ""
};

export const organizationDefaultForm: OrganizationForm = {
  id: 0,
  name: "",
  code: "",
  description: "",
  locations: [],
  images: [],
  documents: [],
  createdAt: "",
  updatedAt: ""
};

// -----------------------------------------
// TYPE GUARDS (Runtime Validation)
// -----------------------------------------

export function isOrganizationDto(obj: unknown): obj is OrganizationDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return "id" in o && "name" in o && Array.isArray(o.locations);
}

export function isLocationDto(obj: unknown): obj is LocationDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return "id" in o && "name" in o && Array.isArray(o.facilities);
}

export function isFacilityDto(obj: unknown): obj is FacilityDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    "id" in o &&
    "name" in o &&
    Array.isArray(o.sections) &&
    Array.isArray(o.subFacilities)
  );
}

export function isSubFacilityDto(obj: unknown): obj is SubFacilityDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return "id" in o && "name" in o && Array.isArray(o.sections);
}

export function isSectionDto(obj: unknown): obj is SectionDto {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return "id" in o && "name" in o;
}
