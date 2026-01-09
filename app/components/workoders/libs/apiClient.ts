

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
  getWorkOrder: (id: number) => Promise<WorkOrderDto>;

  /**
   * Create a new work order
   */
  createWorkOrder: (payload: WorkOrderForm) => Promise<WorkOrderDto>;

  /**
   * Update an existing work order
   */
  updateWorkOrder: (id: number, payload: Partial<WorkOrderDto>) => Promise<WorkOrderDto>;

  /**
   * Delete a work order
   */
  deleteWorkOrder: (id: number) => Promise<void>;

  /**
   * Bulk delete work orders
   */
  bulkDeleteWorkOrders: (ids: (number)[]) => Promise<void>;

  /**
   * Search work orders by term (title, ID, asset, etc.)
   */
  searchWorkOrders: (query: string) => Promise<WorkOrderDto[]>;

  notifyNextApprover: (workOrderId: number) => Promise<void>;

  // Replace signatories for a workorder

  updateWorkOrderSignatories: (
    id: number,
    signatories: CertificateSignatory[]
  ) => Promise<WorkOrderDto[]>;

    uploadSignatureImage: (
    id: number,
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

     // Update entire workorder (PATCH)
  updateWorkOrder: async (id: number, payload: Partial<unknown>) => {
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

  getWorkOrderSummary: async () => {
    const res = await fetch(`/api/workorders/summary`);
    return res.json();
  },

    // notify next approver (backend should queue/send email)
  notifyNextApprover: async (workOrderId: number) => {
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
  updateWorkOrderSignatories: async (id: number, signatories: CertificateSignatory[]) => {
    const res = await fetch(`/api/workorders/${id}/signatories/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signatories }),
    });
    if (!res.ok) throw new Error(`Update signatories failed: ${res.statusText}`);
    return res.json();
  },

  // Optional: upload a single signature image (if you prefer file upload)
  uploadSignatureImage: async (id: number, signatoryId: string, base64DataUrl: string) => {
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

