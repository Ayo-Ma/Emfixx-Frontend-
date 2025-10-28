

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
  assetNumber?: string;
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
