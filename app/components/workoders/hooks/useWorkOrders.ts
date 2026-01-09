"use client";

import { useState } from "react";
import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  WorkOrderDto,
  WorkOrderForm,
  workOrderDefaultForm,
  CertificateSignatory,
} from "../libs/types";
import {
  WorkOrderApiClient,
  validateWorkOrderForm,
} from "../libs/apiClient";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

export const useWorkOrders = () => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [formData, setFormData] =
    useState<WorkOrderForm>(workOrderDefaultForm);

  // ----------------------------------
  // 📜 Infinite List Query
  // ----------------------------------
  const listQuery = useInfiniteQuery<
    { data: WorkOrderDto[]; nextPage: boolean },
    Error
  >({
    queryKey: ["workorders"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === "number" ? pageParam : 1;
      return await WorkOrderApiClient.listWorkOrders(page, 50);
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.nextPage ? allPages.length + 1 : undefined,
    staleTime: 60 * 1000,
  });

  const workOrders = listQuery.data?.pages.flatMap((p) => p.data) ?? [];
  const isLoading = listQuery.isLoading;
  const isFetchingNext = listQuery.isFetchingNextPage;
  const isError = listQuery.isError;
  
    // ----------------------------------
    // 📊 Get Workorders Summary (Cached)
    // ----------------------------------
    const summaryQuery = useQuery({
      queryKey: ["workordersSummary"],
      queryFn: async () => {
        if (!WorkOrderApiClient.getWorkOrderSummary) {
          throw new Error("getWorkOrderSummary is not implemented");
        }
        return await WorkOrderApiClient.getWorkOrderSummary();
      },
      staleTime: 60 * 1000, // cache for 1 min
      refetchOnWindowFocus: false,
      meta: {
        errorMessage: "Failed to fetch Workorders summary",
      },
    });

  // ----------------------------------
  // 🔍 Get Single Work Order
  // ----------------------------------
  const getWorkOrder = async (id: number): Promise<WorkOrderDto> => {
    return WorkOrderApiClient.getWorkOrder(id);
  };

  // ----------------------------------
  // ➕ Create
  // ----------------------------------
  const createMutation = useMutation<WorkOrderDto, Error, WorkOrderForm>({
    mutationFn: async (payload) => {
      const { isValid } = validateWorkOrderForm(payload);
      if (!isValid) throw new Error("Validation failed");

      return await WorkOrderApiClient.createWorkOrder(payload);
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["workorders"] });
      push({
        type: "success",
        message: `Work Order "${res.title}" created`,
      });
    },
    onError: (err) => push({ type: "error", message: err.message }),
  });

  // ----------------------------------
  // 🛠️ Update
  // ----------------------------------
  const updateMutation = useMutation<
    WorkOrderDto,
    Error,
    { id: number; payload: Partial<WorkOrderForm> }
  >({
    mutationFn: async ({ id, payload }) =>
      await WorkOrderApiClient.updateWorkOrder(id, payload),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workorders"] });
      push({ type: "success", message: "Work Order updated" });
    },
    onError: (err) =>
      push({ type: "error", message: err.message || "Update failed" }),
  });

  // ----------------------------------
  // 🗑️ Delete (Single)
  // ----------------------------------
  const deleteMutation = useMutation<
    void,
    Error,
    number,
    { previous?: unknown }
  >({
    mutationFn: async (id) =>
      await WorkOrderApiClient.deleteWorkOrder(id),

    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["workorders"] });

      const previous = qc.getQueryData(["workorders"]);

      // Handle infinite structure
      if (previous && typeof previous === "object" && "pages" in previous) {
        const prev = previous as {
          pages: { data: WorkOrderDto[]; nextPage: boolean }[];
          pageParams: unknown[];
        };

        const updated = {
          ...prev,
          pages: prev.pages.map((page) => ({
            ...page,
            data: page.data.filter((item) => item.id !== id),
          })),
        };

        qc.setQueryData(["workorders"], updated);
      }

      return { previous };
    },

    onError: (err, _, ctx) => {
      if (ctx?.previous) qc.setQueryData(["workorders"], ctx.previous);
      push({ type: "error", message: err.message || "Delete failed" });
    },

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workorders"] });
      push({ type: "success", message: "Work Order deleted" });
    },
  });

  // ----------------------------------
  // 🗑️ Bulk Delete
  // ----------------------------------
  const deleteBulkMutation = useMutation<
    void,
    Error,
    number[],
    { previous?: unknown }
  >({
    mutationFn: async (ids) =>
      await WorkOrderApiClient.bulkDeleteWorkOrders(ids),

    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: ["workorders"] });

      const previous = qc.getQueryData(["workorders"]);

      if (previous && typeof previous === "object" && "pages" in previous) {
        const prev = previous as {
          pages: { data: WorkOrderDto[]; nextPage: boolean }[];
          pageParams: unknown[];
        };

        const updated = {
          ...prev,
          pages: prev.pages.map((page) => ({
            ...page,
            data: page.data.filter((wo) => !ids.includes(wo.id)),
          })),
        };

        qc.setQueryData(["workorders"], updated);
      }

      return { previous };
    },

    onError: (err, _, ctx) => {
      if (ctx?.previous) qc.setQueryData(["workorders"], ctx.previous);
      push({ type: "error", message: err.message });
    },

    onSuccess: (_, ids) => {
      qc.invalidateQueries({ queryKey: ["workorders"] });
      push({
        type: "success",
        message: `${ids.length} work order(s) deleted`,
      });
    },
  });

  // ----------------------------------
  // ✍️ Update Signatories
  // ----------------------------------
  const updateSignatoriesMutation = useMutation<
    WorkOrderDto[],
    Error,
    { id: number; signatories: CertificateSignatory[] }
  >({
    mutationFn: async ({ id, signatories }) =>
      await WorkOrderApiClient.updateWorkOrderSignatories(
        id,
        signatories,
      ),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workorders"] });
      push({ type: "success", message: "Signatories updated" });
    },

    onError: (err) =>
      push({ type: "error", message: err.message || "Update failed" }),
  });

  // ----------------------------------
  // 🔔 Notify Next Approver
  // ----------------------------------
  const notifyApproverMutation = useMutation<void, Error, number>({
    mutationFn: async (id) =>
      await WorkOrderApiClient.notifyNextApprover(id),

    onSuccess: () =>
      push({ type: "success", message: "Next approver notified" }),

    onError: (err) =>
      push({ type: "error", message: err.message || "Notification failed" }),
  });

  // ----------------------------------
  // 🧰 Utilities
  // ----------------------------------
  const resetForm = () => setFormData(workOrderDefaultForm);

  return {
    // Data
    workOrders,
    isLoading,
    isError,
    isFetchingNext,
    formData,
    setFormData,

    // Infinite Controls
    fetchNextPage: listQuery.fetchNextPage,
    hasNextPage: listQuery.hasNextPage,
    refetch: listQuery.refetch,

    // CRUD
    getWorkOrder,
    createWorkOrder: createMutation.mutateAsync,
    updateWorkOrder: updateMutation.mutateAsync,
    deleteWorkOrder: deleteMutation.mutateAsync,
    deleteWorkOrdersBulk: deleteBulkMutation.mutateAsync,

    // --- Summary (cached) ---
    workordersSummary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    refetchSummary: summaryQuery.refetch,

    // Signatory
    updateSignatories: updateSignatoriesMutation.mutateAsync,
    notifyNextApprover: notifyApproverMutation.mutateAsync,

    // Helpers
    resetForm,
  };
};
