// "use client";

// import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
// import { useState } from "react";
// import {
//   WorkOrderDto,
//   WorkOrderForm,
//   defaultWorkOrderForm,
// } from "../libs/types";
// import {generateMockWorkOrders, validateWorkOrderForm, WorkOrderApiClient } from "../libs/apiClient";
// import { useToast } from "app/components/lib/ToastProvider";

// export interface WorkOrderPage {
//   data: WorkOrderDto[];
//   nextPage: boolean;
// }

// interface Signatory {
//   id: string;
//   name: string;
//   role: string;
//   signedAt?: string;
// }

// export const useWorkOrders = (mode: "api" | "test" = "api") => {
//   const qc = useQueryClient();
//   const { push } = useToast();



//   const [formData, setFormData] = useState<WorkOrderForm>(defaultWorkOrderForm());
//   const [isMockMode, setIsMockMode] = useState(false);

//     if (mode ==="test"){ setIsMockMode(true);}
//   const listQuery = useQuery<WorkOrderDto[], Error>({
//     queryKey: ["workorders"],
//     queryFn: async () => {
//       try {
//         const res = await WorkOrderApiClient.listWorkOrders(1, 100);
//         return res.data as WorkOrderDto[];
//       } catch {
//         setIsMockMode(true);
//         return generateMockWorkOrders(60);
//       }
//     },
//     staleTime: 30 * 1000,
//   });

//   const workOrders = listQuery.data ?? [];
//   const isLoading = listQuery.isLoading;
//   const isError = listQuery.isError;


//   // 🔹 Create
//   const createMutation = useMutation<WorkOrderDto, Error, WorkOrderForm>({
//     mutationFn: async (payload) => {
//       const { isValid } = validateWorkOrderForm(payload);
//       if (!isValid) throw new Error("Validation failed");
//       return WorkOrderApiClient.createWorkOrder(payload);
//     },
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
//     onError: (err) => push({ type: "error", message: err.message }),
//   });

//   // 🔹 Update
//   const updateMutation = useMutation<WorkOrderDto,Error,{ id: string; payload: Partial<WorkOrderForm> }>({
//     mutationFn: async ({ id, payload }) => WorkOrderApiClient.updateWorkOrder(id, payload),
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
//     onError: (err) => push({ type: "error", message: err.message }),
//   });

//   // 🔹 Delete
//   const deleteMutation = useMutation<void, Error, string>({
//     mutationFn: async (id) => WorkOrderApiClient.deleteWorkOrder(id),
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
//     onError: (err) => push({ type: "error", message: err.message }),
//   });

//   // 🔹 Update signatories
//   const updateSignatories = async (workOrderId: string, signatories: Signatory[]) => {
//     const res = await WorkOrderApiClient.updateWorkOrderSignatories(workOrderId, signatories);
//     qc.invalidateQueries({ queryKey: ["workorders"] });
//     qc.invalidateQueries({ queryKey: ["workorder", workOrderId] });
//     return res;
//   };

//   // 🔹 Notify next approver
//   const notifyNextApprover = async (workOrderId: string) => {
//     await WorkOrderApiClient.notifyNextApprover(workOrderId);
//     push({ type: "success", message: "Next approver notified" });
//   };

//   return {
//     // Data
//     workOrders,
//     isLoading,
//     isError,
//     isMockMode,
//     formData,
//     setFormData,

//     // Mutations
//     createWorkOrder: createMutation.mutateAsync,
//     updateWorkOrder: updateMutation.mutateAsync,
//     deleteWorkOrder: deleteMutation.mutateAsync,

//     // Signatory helpers
//     updateSignatories,
//     notifyNextApprover,

//     // Utilities
//     resetForm: () => setFormData(defaultWorkOrderForm()),
//     refetch: listQuery.refetch,
//   };
// };

"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
//   useInfiniteQuery,
} from "@tanstack/react-query";
import { useState } from "react";
import {
  WorkOrderDto,
  WorkOrderForm,
  defaultWorkOrderForm,
} from "../libs/types";
import {
  generateMockWorkOrders,
  validateWorkOrderForm,
  WorkOrderApiClient,
} from "../libs/apiClient";
import { useToast } from "app/components/lib/ToastProvider";

export interface WorkOrderPage {
  data: WorkOrderDto[];
  nextPage: boolean;
}

interface Signatory {
  id: string;
  name: string;
  role: string;
  signedAt?: string;
}

export const useWorkOrders = (mode: "api" | "test" = "api") => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [formData, setFormData] = useState<WorkOrderForm>(
    defaultWorkOrderForm()
  );
  const [isMockMode, setIsMockMode] = useState(mode === "test");

  // 🔹 List query (API or fallback to mock)
  const listQuery = useQuery<WorkOrderDto[], Error>({
    queryKey: ["workorders"],
    queryFn: async () => {
      try {
        const res = await WorkOrderApiClient.listWorkOrders(1, 100);
        return res.data as WorkOrderDto[];
      } catch {
        setIsMockMode(true);
        return generateMockWorkOrders(60);
      }
    },
    staleTime: 30 * 1000,
  });

  const workOrders = listQuery.data ?? [];
  const isLoading = listQuery.isLoading;
  const isError = listQuery.isError;

  // 🔹 Infinite scroll (mock mode only)
//   const infiniteQuery = useInfiniteQuery<WorkOrderDto[]>({
//     queryKey: ["workorders-infinite"],
//     queryFn: async ({ pageParam = 0 }) =>
//       generateMockWorkOrders(20, pageParam as number),
//     getNextPageParam: (lastPage, allPages) =>
//       (lastPage as WorkOrderDto[]).length === 20 ? allPages.length : undefined,
//     initialPageParam: 0,
//     enabled: isMockMode,
//   });

  // 🔹 Create
  const createMutation = useMutation<WorkOrderDto, Error, WorkOrderForm>({
    mutationFn: async (payload) => {
      const { isValid } = validateWorkOrderForm(payload);
      if (!isValid) throw new Error("Validation failed");
      return WorkOrderApiClient.createWorkOrder(payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
    onError: (err) => push({ type: "error", message: err.message }),
  });

  // 🔹 Update
  const updateMutation = useMutation<
    WorkOrderDto,
    Error,
    { id: string; payload: Partial<WorkOrderForm> }
  >({
    mutationFn: async ({ id, payload }) =>
      WorkOrderApiClient.updateWorkOrder(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
    onError: (err) => push({ type: "error", message: err.message }),
  });

  // 🔹 Delete
  const deleteMutation = useMutation<void, Error, string, { previous: WorkOrderDto[] }>({
    mutationFn: async (id) => WorkOrderApiClient.deleteWorkOrder(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["workorders"] });
      const previous =
        (qc.getQueryData<WorkOrderDto[]>(["workorders"]) ?? []) as WorkOrderDto[];
      qc.setQueryData(
        ["workorders"],
        previous.filter((wo) => wo.id !== id)
      );
      return { previous };
    },
    onError: (err, _, ctx) => {
      if (ctx?.previous) qc.setQueryData(["workorders"], ctx.previous);
      push({ type: "error", message: err.message });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
  });

  // 🔹 Update signatories
  const updateSignatories = async (
    workOrderId: string,
    signatories: Signatory[]
  ) => {
    const res = await WorkOrderApiClient.updateWorkOrderSignatories(
      workOrderId,
      signatories
    );
    qc.invalidateQueries({ queryKey: ["workorders"] });
    qc.invalidateQueries({ queryKey: ["workorder", workOrderId] });
    return res;
  };

  // 🔹 Notify next approver
  const notifyNextApprover = async (workOrderId: string) => {
    await WorkOrderApiClient.notifyNextApprover(workOrderId);
    push({ type: "success", message: "Next approver notified" });
  };

  return {
    // Data
    workOrders,
    isLoading,
    isError,
    isMockMode,
    formData,
    setFormData,

    // Infinite Scroll
    // infiniteQuery,

    // Mutations
    createWorkOrder: createMutation.mutateAsync,
    updateWorkOrder: updateMutation.mutateAsync,
    deleteWorkOrder: deleteMutation.mutateAsync,

    // Signatory helpers
    updateSignatories,
    notifyNextApprover,

    // Utilities
    resetForm: () => setFormData(defaultWorkOrderForm()),
    refetch: listQuery.refetch,
  };
};
