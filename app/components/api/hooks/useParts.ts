"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PartApiClient } from "../libs/apiClient";
import { PartDto, PartForm } from "../libs/types";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

const PARTS_KEY = "parts";
const PART_KEY = "part";

export const useListParts = (page = 1, pageSize = 10) => {
  return useQuery({
    queryKey: [PARTS_KEY, { page, pageSize }],
    queryFn: () => PartApiClient.listParts(page, pageSize),
  });
};

export const usePart = (id?: string | number) => {
  return useQuery({
    queryKey: [PART_KEY, id],
    queryFn: () => (id ? PartApiClient.getPart(id) : null),
    enabled: !!id,
  });
};

export const useCreatePart = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PartForm) => PartApiClient.createPart(data),
    onSuccess: (res) => {
      push({ type: "success", message: `Part "${res.name}" created successfully` });
      queryClient.invalidateQueries({ queryKey: [PARTS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to create part";
      push({ type: "error", message });
    },
  });
};

export const useUpdatePart = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: Partial<PartDto> }) =>
      PartApiClient.updatePart(id, data),
    onSuccess: () => {
      push({ type: "success", message: "Part updated successfully" });
      queryClient.invalidateQueries({ queryKey: [PARTS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to update part";
      push({ type: "error", message });
    },
  });
};

export const useDeletePart = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => PartApiClient.deletePart(id),
    onSuccess: () => {
      push({ type: "success", message: "Part deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [PARTS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to delete part";
      push({ type: "error", message });
    },
  });
};

export const useBulkDeleteParts = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: (string | number)[]) => PartApiClient.bulkDeleteParts(ids),
    onSuccess: () => {
      push({ type: "success", message: "Parts deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [PARTS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to delete parts";
      push({ type: "error", message });
    },
  });
};
