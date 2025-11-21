"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AssetApiClient } from "../libs/apiClient";
import { AssetDto, AssetForm } from "../libs/types";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

const ASSETS_KEY = "assets";
const ASSET_KEY = "asset";

export const useListAssets = (page = 1, pageSize = 10) => {
  return useQuery({
    queryKey: [ASSETS_KEY, { page, pageSize }],
    queryFn: () => AssetApiClient.listAssets(page, pageSize),
  });
};

export const useAsset = (id?: string | number) => {
  return useQuery({
    queryKey: [ASSET_KEY, id],
    queryFn: () => (id ? AssetApiClient.getAsset(id) : null),
    enabled: !!id,
  });
};

export const useCreateAsset = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AssetForm) => AssetApiClient.createAsset(data),
    onSuccess: (res: AssetDto) => {
      push({ type: "success", message: `Asset "${res.name}" created successfully` });
      queryClient.invalidateQueries({ queryKey: [ASSETS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to create asset";
      push({ type: "error", message });
    },
  });
};

export const useUpdateAsset = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string | number; data: Partial<AssetDto> }) =>
      AssetApiClient.updateAsset(id, data),
    onSuccess: (res: AssetDto) => {
      push({ type: "success", message: `Asset "${res.name}" updated successfully` });
      queryClient.invalidateQueries({ queryKey: [ASSETS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to update asset";
      push({ type: "error", message });
    },
  });
};

export const useDeleteAsset = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => AssetApiClient.deleteAsset(id),
    onSuccess: () => {
      push({ type: "success", message: "Asset deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [ASSETS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to delete asset";
      push({ type: "error", message });
    },
  });
};

export const useBulkDeleteAssets = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: (string | number)[]) => AssetApiClient.bulkDeleteAssets(ids),
    onSuccess: () => {
      push({ type: "success", message: "Assets deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [ASSETS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to delete assets";
      push({ type: "error", message });
    },
  });
};

export const useBulkUpdateAssets = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { ids: (string | number)[]; update: Partial<AssetDto> }) =>
      AssetApiClient.bulkUpdateAssets(payload),
    onSuccess: () => {
      push({ type: "success", message: "Assets updated successfully" });
      queryClient.invalidateQueries({ queryKey: [ASSETS_KEY] });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to update assets";
      push({ type: "error", message });
    },
  });
};
