

// -----------------------------------------
// CMMS: Work Order API Client Interface
// -----------------------------------------

import { CertificateSignatory, WorkOrderDto, WorkOrderForm } from "./types";

export interface WorkOrderApiClientProps {
  /**
   * Get a paginated list of work orders
   */
  listWorkOrders: (
    page: number,
    pageSize: number
  ) => Promise<{ data: WorkOrderDto[]; nextPage: boolean }>;

  /**
   * Get a single work order by ID
   */
  getWorkOrder: (id: string | number) => Promise<WorkOrderDto>;

  /**
   * Create a new work order
   */
  createWorkOrder: (payload: WorkOrderForm) => Promise<WorkOrderDto>;

  /**
   * Update an existing work order
   */
  updateWorkOrder: (id: string | number, payload: Partial<WorkOrderDto>) => Promise<WorkOrderDto>;

  /**
   * Delete a work order
   */
  deleteWorkOrder: (id: string | number) => Promise<void>;

  /**
   * Bulk delete work orders
   */
  bulkDeleteWorkOrders: (ids: (string | number)[]) => Promise<void>;

  /**
   * Search work orders by term (title, ID, asset, etc.)
   */
  searchWorkOrders: (query: string) => Promise<WorkOrderDto[]>;

  notifyNextApprover: (workOrderId: string | number) => Promise<void>;

  // Replace signatories for a workorder

  updateWorkOrderSignatories: (
    id: string | number,
    signatories: CertificateSignatory[]
  ) => Promise<WorkOrderDto[]>;

    uploadSignatureImage: (
    id: string | number,
    signatoryId: string,
    base64DataUrl: string
  ) => Promise<WorkOrderDto[]>;
  /**
   * Get dashboard summary (optional)
   */
  getWorkOrderSummary?: () => Promise<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
  }>;
}


export const WorkOrderApiClient: WorkOrderApiClientProps = {
  listWorkOrders: async (page, pageSize) => {
    const res = await fetch(`/api/workorders?page=${page}&pageSize=${pageSize}`);
    return res.json();
  },
  getWorkOrder: async (id) => {
    const res = await fetch(`/api/workorders/${id}`);
    return res.json();
  },
  createWorkOrder: async (payload) => {
    const res = await fetch(`/api/workorders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  },
//   updateWorkOrder: async (id, payload) => {
//     const res = await fetch(`/api/workorders/${id}`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });
//     return res.json();
//   },

     // Update entire workorder (PATCH)
  updateWorkOrder: async (id: string | number, payload: Partial<unknown>) => {
    const res = await fetch(`/api/workorders/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Update failed: ${res.statusText}`);
    return res.json();
  },

  deleteWorkOrder: async (id) => {
    await fetch(`/api/workorders/${id}`, { method: "DELETE" });
  },
  bulkDeleteWorkOrders: async (ids) => {
    await fetch(`/api/workorders/bulk-delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
  },
  searchWorkOrders: async (query) => {
    const res = await fetch(`/api/workorders/search?q=${encodeURIComponent(query)}`);
    return res.json();
  },

    // notify next approver (backend should queue/send email)
  notifyNextApprover: async (workOrderId: string | number) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/workorders/${workOrderId}/notify-next/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
      credentials: "include",
    });
    if (!res.ok) throw new Error("Notify failed");
    return res.json();
  },


  // Replace signatories for a workorder (send an array of signatory objects)
  // Endpoint: PUT /api/workorders/:id/signatories/
  updateWorkOrderSignatories: async (id: string | number, signatories: CertificateSignatory[]) => {
    const res = await fetch(`/api/workorders/${id}/signatories/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signatories }),
    });
    if (!res.ok) throw new Error(`Update signatories failed: ${res.statusText}`);
    return res.json();
  },

  // Optional: upload a single signature image (if you prefer file upload)
  uploadSignatureImage: async (id: string | number, signatoryId: string, base64DataUrl: string) => {
    // Endpoint: POST /api/workorders/:id/signatories/:signatoryId/signature/
    const res = await fetch(`/api/workorders/${id}/signatories/${signatoryId}/signature/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signatureImage: base64DataUrl }),
    });
    if (!res.ok) throw new Error(`Upload signature failed: ${res.statusText}`);
    return res.json();
  },
};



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

/**
 * Generate a paginated mock response for useInfiniteQuery.
 */
// export const generateMockWorkOrderPage = (
//   page: number,
//   limit = 10,
//   total = 100
// ): WorkOrderPage => {
//   const start = (page - 1) * limit + 1;
//   const end = Math.min(start + limit - 1, total);

//   const data = Array.from({ length: end - start + 1 }, (_, i) =>
//     generateMockWorkOrder(start + i)
//   );

//   return {
//     data,
//     nextPage: end < total, // `true` if there’s still more data
//   };
// };