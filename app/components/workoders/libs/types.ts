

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
  tempId?: string;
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
  tempId: `TEMP-WO-${Date.now()}`,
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

// -----------------------------------------
// CMMS: Work Order Validation Utility
// -----------------------------------------

/**
 * Validate required fields for a Work Order form.
 * Returns a list of missing or invalid fields and a boolean `isValid`.
 */
export const validateWorkOrderForm = (
  form: WorkOrderForm
): { isValid: boolean; errors: Partial<Record<keyof WorkOrderForm, string>> } => {
  const errors: Partial<Record<keyof WorkOrderForm, string>> = {};

  // ✅ Required field checks
  if (!form.title?.trim()) errors.title = "Work order title is required";
  if (!form.type?.trim()) errors.type = "Work order type is required";
  if (!form.category?.trim()) errors.category = "Category is required";
  if (!form.priority?.trim()) errors.priority = "Priority is required";
  if (!form.location?.trim()) errors.location = "Location is required";
  if (!form.requestedBy?.trim()) errors.requestedBy = "Requested By is required";

  // Optional: check if planned downtime requires duration
  if (form.plannedDowntime && !form.downtimeDuration) {
    errors.downtimeDuration = "Downtime duration must be specified if downtime is planned";
  }

  // Optional: if certificate is required but no signatories
  if (form.certificateReq && (!form.certificateSignatory || form.certificateSignatory.length === 0)) {
    errors.certificateSignatory = "At least one signatory is required when certificate is required";
  }

  // Example: ensure start < end
  if (form.startDate && form.endDate && new Date(form.startDate) > new Date(form.endDate)) {
    errors.endDate = "End date cannot be earlier than start date";
  }

  const isValid = Object.keys(errors).length === 0;

  return { isValid, errors };
};

// -----------------------------------------
// CMMS: Work Order Mock Data Generator
// -----------------------------------------

/**
 * Generate a single mock WorkOrderDto with realistic data.
 */
export const generateMockWorkOrder = (id: number): WorkOrderDto => ({
  id: `WO-${id.toString().padStart(4, "0")}`,
  title: `Routine Maintenance - ${["Pump", "Compressor", "Motor", "Fan"][id % 4]}`,
  type: ["Corrective", "Preventive", "Inspection"][id % 3],
  category: ["Mechanical", "Electrical", "Instrumentation"][id % 3],
  status: ["Pending", "In Progress", "Completed"][id % 3],
  priority: ["Low", "Medium", "High", "Critical"][id % 4],
  requestedBy: ["John Doe", "Jane Smith", "Engineer Lee", "Technician Paul"][id % 4],
  requestedDate: new Date(Date.now() - id * 86400000).toISOString(),
  location: ["Boiler Room", "Production Line A", "Cooling Tower", "Workshop"][id % 4],
  facility: "Main Plant",
  section: ["Utilities", "Packaging", "Maintenance"][id % 3],
  assets: [
    {
      id: `A-${id}`,
      name: `Asset #${id}`,
      assetNumber: `AST-${1000 + id}`,
      location: "Plant 1",
      status: "Active",
    },
  ],
  description: "Routine inspection and cleaning of mechanical equipment.",
  checklist: "Check bearings, lubrication, and electrical connections.",
  permits: ["Hot Work", "LOTO"],
  approvalPersonnel: ["Supervisor", "Safety Officer"],
  startDate: new Date().toISOString(),
  endDate: new Date(Date.now() + 86400000).toISOString(),
  duration: "8h",
  completionDate: undefined,
  plannedDowntime: id % 2 === 0,
  downtimeDuration: id % 2 === 0 ? "2h" : "",
  scheduleMethod: "Manual",
  linkedPM: id % 3 === 0 ? `PM-${id}` : "",
  newPmStartDate: undefined,
  newPmInterval: undefined,
  newPmIntervalUnit: "",
  newPmEndDate: undefined,
  assignedPersonnel: ["Technician A", "Technician B"],
  shiftAssigned: "Day",
  supervisor: "Engr. Thompson",
  externalContractor: id % 3 === 0 ? "Omega Maintenance Ltd." : "",
  consumableTools: "Grease, Cleaning Cloth, Multimeter",
  parts: [
    { id: `P-${id}`, name: "Bearing", qty: 2, uom: "pcs"},
    { id: `P-${id}-2`, name: "Belt", qty: 1, uom: "pcs"},
  ],
  completionNoteReq: true,
  actualLabourHourReq: true,
  supervisorApprovalReq: true,
  certificateReq: id % 2 === 0,
  certificateSignatory: [
    { id: "1", name: "Supervisor", role: "Maintenance", priority: 1, approved: false },
    { id: "2", name: "QA Officer", role: "Quality Assurance", priority: 2, approved: false },
  ],
});

/**
 * Generate an array of mock work orders
 */
export const generateMockWorkOrders = (count = 10): WorkOrderDto[] => {
  return Array.from({ length: count }, (_, i) => generateMockWorkOrder(i + 1));
};
