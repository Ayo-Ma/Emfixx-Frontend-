// "use client";

// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { useState } from "react";

// // Replace this import with your actual API client
// import { apiClient } from "../libs/apiClient";
// import { WorkOrderDto, WorkOrderForm } from "../libs/types";
// import { validateWorkOrderForm } from "../libs/types";
// import { generateMockWorkOrders, defaultWorkOrderForm } from "../libs/types";
// import { useToast } from "../../lib/ToastProvider";
// /**
//  * useWorkOrders
//  * Central React hook for managing work order lifecycle (CRUD + validation)
//  */
// export const useWorkOrders = () => {
//   const queryClient = useQueryClient();
//   const { push } = useToast();

//   const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrderDto | null>(null);
//   const [formData, setFormData] = useState<WorkOrderForm>(defaultWorkOrderForm());
//   const [isMockMode, setIsMockMode] = useState(false);

//   // 🔹 Fetch all work orders
//   const {
//     data: workOrders = [],
//     isLoading,
//     isError,
//     refetch,
//   } = useQuery<WorkOrderDto[]>({
//     queryKey: ["workorders"],
//     queryFn: async () => {
//       try {
//         const res = await apiClient.listWorkOrders(1, 50);
//         return res.data;
//       } catch (err) {
//         console.warn("API not reachable — using mock data" + err);
//         setIsMockMode(true);
//         return generateMockWorkOrders(10);
//       }
//     },
//   });

// // ...

// // 🔹 Create Work Order
// const createMutation = useMutation({
//   mutationFn: async (payload: WorkOrderForm) => {
//     const { isValid, errors } = validateWorkOrderForm(payload);
//     if (!isValid) {
//       console.error(errors);
//       push({ type: "error", message: "Please complete all required fields." });
//       throw new Error("Validation failed");
//     }
//     return await apiClient.createWorkOrder(payload as WorkOrderDto);
//   },
//   onSuccess: (newWO) => {
//     queryClient.invalidateQueries({ queryKey: ["workorders"] });
//     push({ type: "success", message: `Work Order ${newWO.id} created successfully.` });
//   },
//   onError: (error: unknown) => {
//     const message =
//       error instanceof Error
//         ? error.message
//         : "An unknown error occurred while creating the work order";
//     push({ type: "error", message });
//   },
// });

// // 🔹 Update Work Order
// const updateMutation = useMutation({
//   mutationFn: async ({ id, payload }: { id: string; payload: Partial<WorkOrderForm> }) => {
//     const { isValid } = validateWorkOrderForm({ ...formData, ...payload });
//     if (!isValid) throw new Error("Validation failed");
//     return await apiClient.updateWorkOrder(id, payload);
//   },
//   onSuccess: (updatedWO) => {
//     queryClient.invalidateQueries({ queryKey: ["workorders"] });
//     push({ type: "success", message: `Work Order ${updatedWO.id} updated successfully.` });
//   },
//   onError: (error: unknown) => {
//     const message =
//       error instanceof Error
//         ? error.message
//         : "An unknown error occurred while updating the work order";
//     push({ type: "error", message });
//   },
// });

// // 🔹 Delete Work Order
// const deleteMutation = useMutation({
//   mutationFn: async (id: string) => await apiClient.deleteWorkOrder(id),
//   onSuccess: () => {
//     queryClient.invalidateQueries({ queryKey: ["workorders"] });
//     push({ type: "success", message: "Work Order deleted successfully." });
//   },
//   onError: (error: unknown) => {
//     const message =
//       error instanceof Error
//         ? error.message
//         : "An unknown error occurred while deleting the work order";
//     push({ type: "error", message });
//   },
// });


//   // 🔹 Search Work Orders
//   const searchWorkOrders = async (query: string) => {
//     if (!query.trim()) return workOrders;
//     try {
//       const results = await apiClient.searchWorkOrders(query);
//       return results;
//     } catch {
//       // Fallback search in mock mode
//       return workOrders.filter((wo) =>
//         wo.title.toLowerCase().includes(query.toLowerCase()) ||
//         wo.id.toLowerCase().includes(query.toLowerCase())
//       );
//     }
//   };

//   // 🔹 Utility Actions
//   const resetForm = () => setFormData(defaultWorkOrderForm());
//   const selectWorkOrder = (wo: WorkOrderDto | null) => setSelectedWorkOrder(wo);

//   return {
//     // Data
//     workOrders,
//     isLoading,
//     isError,
//     isMockMode,
//     formData,
//     selectedWorkOrder,

//     // Mutations
//     createWorkOrder: createMutation.mutateAsync,
//     updateWorkOrder: updateMutation.mutateAsync,
//     deleteWorkOrder: deleteMutation.mutateAsync,

//     // Utilities
//     refetch,
//     resetForm,
//     setFormData,
//     selectWorkOrder,
//     searchWorkOrders,
//   };
// };


// app/components/workorders/hooks/useWorkOrders.ts
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  WorkOrderDto,
  WorkOrderForm,
  defaultWorkOrderForm,
  validateWorkOrderForm,
  generateMockWorkOrders,
} from "../libs/types";
import { apiClient } from "../libs/apiClient";
import { useWorkOrderRealtime } from "./useWorkOrderRealtime";
import { useToast } from "app/components/lib/ToastProvider";

export const useWorkOrders = () => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [formData, setFormData] = useState<WorkOrderForm>(defaultWorkOrderForm());
  const [isMockMode, setIsMockMode] = useState(false);

  // Realtime: connect and auto-invalidate queries on messages
  useWorkOrderRealtime({ enabled: true });

  const listQuery = useQuery({
    queryKey: ["workorders"],
    queryFn: async () => {
      try {
        const res = await apiClient.listWorkOrders(1, 100);
        return res.data as WorkOrderDto[];
      } catch (e) {
        setIsMockMode(true);
        return generateMockWorkOrders(12);
      }
    },
    staleTime: 30 * 1000,
  });

  const workOrders = listQuery.data ?? [];
  const isLoading = listQuery.isLoading;
  const isError = listQuery.isError;

  // create / update / delete (same as before)
  const createMutation = useMutation({
    mutationFn: async (payload: WorkOrderForm) => {
      const { isValid } = validateWorkOrderForm(payload);
      if (!isValid) throw new Error("Validation failed");
      return apiClient.createWorkOrder(payload as any);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<WorkOrderForm> }) => {
      return apiClient.updateWorkOrder(id, payload as any);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiClient.deleteWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
  });

  // update signatories (calls API and invalidates)
  const updateSignatories = async (workOrderId: string, signatories: any[]) => {
    const res = await apiClient.updateWorkOrderSignatories(workOrderId, signatories);
    qc.invalidateQueries({ queryKey: ["workorders"] });
    qc.invalidateQueries({ queryKey: ["workorder", workOrderId] });
    return res;
  };

  // notify next approver
  const notifyNextApprover = async (workOrderId: string) => {
    const res = await apiClient.notifyNextApprover(workOrderId);
    push({ type: "success", message: "Next approver notified" });
    return res;
  };

  return {
    // data
    workOrders,
    isLoading,
    isError,
    isMockMode,
    formData,
    setFormData,

    // mutations
    createWorkOrder: createMutation.mutateAsync,
    updateWorkOrder: updateMutation.mutateAsync,
    deleteWorkOrder: deleteMutation.mutateAsync,

    // signatory helpers
    updateSignatories,
    notifyNextApprover,

    // utilities
    resetForm: () => setFormData(defaultWorkOrderForm()),
    refetch: listQuery.refetch,
  };
};
