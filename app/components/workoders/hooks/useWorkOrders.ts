"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  WorkOrderDto,
  WorkOrderForm,
  defaultWorkOrderForm,
  validateWorkOrderForm,
  generateMockWorkOrders,
} from "../libs/types";
import { apiClient } from "../libs/apiClient";
import { useToast } from "app/components/lib/ToastProvider";

interface Signatory {
  id: string;
  name: string;
  role: string;
  signedAt?: string;
}

export const useWorkOrders = () => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [formData, setFormData] = useState<WorkOrderForm>(defaultWorkOrderForm());
  const [isMockMode, setIsMockMode] = useState(false);

  const listQuery = useQuery<WorkOrderDto[], Error>({
    queryKey: ["workorders"],
    queryFn: async () => {
      try {
        const res = await apiClient.listWorkOrders(1, 100);
        return res.data as WorkOrderDto[];
      } catch {
        setIsMockMode(true);
        return generateMockWorkOrders(12);
      }
    },
    staleTime: 30 * 1000,
  });

  const workOrders = listQuery.data ?? [];
  const isLoading = listQuery.isLoading;
  const isError = listQuery.isError;

  // 🔹 Create
  const createMutation = useMutation<WorkOrderDto, Error, WorkOrderForm>({
    mutationFn: async (payload) => {
      const { isValid } = validateWorkOrderForm(payload);
      if (!isValid) throw new Error("Validation failed");
      return apiClient.createWorkOrder(payload);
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
    mutationFn: async ({ id, payload }) => apiClient.updateWorkOrder(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
    onError: (err) => push({ type: "error", message: err.message }),
  });

  // 🔹 Delete
  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: async (id) => apiClient.deleteWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workorders"] }),
    onError: (err) => push({ type: "error", message: err.message }),
  });

  // 🔹 Update signatories
  const updateSignatories = async (workOrderId: string, signatories: Signatory[]) => {
    const res = await apiClient.updateWorkOrderSignatories(workOrderId, signatories);
    qc.invalidateQueries({ queryKey: ["workorders"] });
    qc.invalidateQueries({ queryKey: ["workorder", workOrderId] });
    return res;
  };

  // 🔹 Notify next approver
  const notifyNextApprover = async (workOrderId: string) => {
    await apiClient.notifyNextApprover(workOrderId);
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
