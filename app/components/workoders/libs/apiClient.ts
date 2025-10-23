

// -----------------------------------------
// CMMS: Work Order API Client Interface
// -----------------------------------------

import { CertificateSignatory, WorkOrderDto, WorkOrderForm } from "./types";

export interface WorkOrderApiClient {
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


export const apiClient: WorkOrderApiClient = {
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

 