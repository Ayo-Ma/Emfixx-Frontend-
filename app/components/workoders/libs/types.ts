

// -----------------------------------------
// CMMS: Work Order Types
// -----------------------------------------
export const VALID_STATUSES = ["Open", "In Progress", "Completed", "Closed"] as const;

export type WorkOrderStatus = typeof VALID_STATUSES[number];

export interface AssetRef {
  id: number;
  name: string;
  number: string;
  location: string;
  facility: string;
  section: string;
  status: string;
}

export interface PartRef {
  id: number;
  name: string;
  location: string;
  facility: string;
  section: string;
  shelfNumber: string;
  qty: number;
  uom?: string;
}

export interface CertificateSignatory {
  id: number;
  email: string
  name: string;
  role?: string;
  priority?: number; // order of approval
  signed?: boolean;
  signedAt?: string;
  signatureImage?: string;
}

export interface FileRef {
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
}
export interface HistoryEntry {
  timestamp: string;
  action: string;
  user?: string;
  note?: string;
  meta?: Record<string, unknown>;
}

export interface WorkOrderDto {
  id: number;

  // Basic Info
  title: string;
  type: string;           // Corrective, Preventive, Breakdown, Safety, Inspection
  category: string;       // Electrical, Mechanical, Instrumentation, Civil
  priority: string;       // Low, Medium, High, Emergency
  status: WorkOrderStatus;         // Open, In Progress, Completed, Closed

  // Request Info
  requestedBy: string;
  requestedDate?: string;

  // Location
  location: string;
  facility?: string;
  section?: string;

  // Asset/Equipment
  assets: AssetRef[];     // A work order can affect multiple assets

  // Job Details
  description?: string;
  checklist?: string[];
  permits: string[];      // Hot Work, Confined Space, Isolation, etc.

  // Approvals
  approvalPersonnel: string[];

  // Planning & Scheduling
  startDate?: string;     // Planned start
  endDate?: string;       // Planned end
  duration?: string;      // Planned duration
  plannedDowntime: boolean;
  downtimeDuration?: string;

  // Personnel
  assignedPersonnel: string[];
  supervisor?: string;
  externalContractor?: string;

  // Materials & Inventory
  consumableTools?: string; 
  parts: PartRef[];
  images: FileRef[];
  documents: FileRef[];

  // Closure Requirements
  completionNoteReq: boolean;
  actualLabourHourReq: boolean;
  supervisorApprovalReq: boolean;

  // Completion
  completionDate?: string;

  // Certificates (optional but useful)
  certificateReq: boolean;
  certificateSignatory: CertificateSignatory[];

   // Extras
    history?: HistoryEntry[];
}

export interface WorkOrderForm extends WorkOrderDto {
  id: number; // ensure editable string in forms
}

export const workOrderDefaultForm: WorkOrderForm = {
  id: 0,
  
  // Basic Info
  title: "",
  type: "",
  category: "",
  priority: "Medium",
  status: "Open",

  // Request Info
  requestedBy: "",
  requestedDate: "",

  // Location
  location: "",
  facility: "",
  section: "",

  // Assets
  assets: [],

  // Job Details
  description: "",
  checklist: [],
  permits: [],
  images: [], // new field for multiple image URLs
  documents: [],

  // Approvals
  approvalPersonnel: [],

  // Planning & Scheduling
  startDate: "",
  endDate: "",
  duration: "",
  plannedDowntime: false,
  downtimeDuration: "",

  // Personnel
  assignedPersonnel: [],
  supervisor: "",
  externalContractor: "",

  // Materials & Inventory
  consumableTools: "",
  parts: [],

  // Closure Requirements
  completionNoteReq: false,
  actualLabourHourReq: false,
  supervisorApprovalReq: false,

  // Completion
  completionDate: "",

  // Certificates
  certificateReq: false,
  certificateSignatory: [],
};
