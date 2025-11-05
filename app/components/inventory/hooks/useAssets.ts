"use client";

import { useState } from "react";
import {
  useQueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { AssetDto, AssetForm, assetDefaultForm } from "../libs/types";
import { AssetApiClient, validateAssetForm } from "../libs/apiClient";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

export const useAssets = () => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [formData, setFormData] = useState<AssetForm>(assetDefaultForm);

  // ----------------------------------
  // 📜 Infinite List Query
  // ----------------------------------
  const listQuery = useInfiniteQuery<
    { data: AssetDto[]; nextPage: boolean },
    Error
  >({
    queryKey: ["assets"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === "number" ? pageParam : 1;
      const res = await AssetApiClient.listAssets(page, 50);
      return res;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.nextPage ? allPages.length + 1 : undefined,
    staleTime: 60 * 1000,
  });

  const assets = listQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const isLoading = listQuery.isLoading;
  const isFetchingNext = listQuery.isFetchingNextPage;
  const isError = listQuery.isError;

  // ----------------------------------
  // 📊 Get Asset Summary (Cached)
  // ----------------------------------
  const summaryQuery = useQuery({
    queryKey: ["assetSummary"],
    queryFn: async () => {
      if (!AssetApiClient.getAssetSummary) {
        throw new Error("getAssetSummary is not implemented");
      }
      return await AssetApiClient.getAssetSummary();
    },
    staleTime: 60 * 1000, // cache for 1 min
    refetchOnWindowFocus: false,
    meta: {
      errorMessage: "Failed to fetch asset summary",
    },
  });

  // ----------------------------------
  // 🔍 Get Single Asset
  // ----------------------------------
  const getAsset = async (id: string | number): Promise<AssetDto> => {
    return AssetApiClient.getAsset(id);
  };

  // ----------------------------------
  // ➕ Create Asset
  // ----------------------------------
  const createMutation = useMutation<AssetDto, Error, AssetForm>({
    mutationFn: async (payload) => {
      const { isValid } = validateAssetForm(payload);
      if (!isValid) throw new Error("Validation failed");
      return AssetApiClient.createAsset(payload);
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["assets"] });
      qc.invalidateQueries({ queryKey: ["assetSummary"] }); // refresh summary
      push({ type: "success", message: `Asset "${res.name}" created`});
    },
    onError: (err) =>
      push({ type: "error", message: err.message || "Create failed" }),
  });

  // ----------------------------------
  // 🛠️ Update Asset
  // ----------------------------------
  const updateMutation = useMutation<
    AssetDto,
    Error,
    { id: string | number; payload: Partial<AssetForm> }
  >({
    mutationFn: async ({ id, payload }) =>
      AssetApiClient.updateAsset(id, payload),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["assets"] });
      qc.invalidateQueries({ queryKey: ["assetSummary"] });
      push({ type: "success", message: `Asset "${res.name}" updated` });
    },
    onError: (err) =>
      push({ type: "error", message: err.message || "Update failed" }),
  });

  // ----------------------------------
  // 🗑️ Delete Asset (Single)
  // ----------------------------------
  const deleteMutation = useMutation<
    void,
    Error,
    string | number,
    { previous: AssetDto[] }
  >({
    mutationFn: async (id) => AssetApiClient.deleteAsset(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["assets"] });
      const previous = qc.getQueryData<AssetDto[]>(["assets"]) ?? [];
      qc.setQueryData(["assets"], previous.filter((a) => a.id !== id));
      return { previous };
    },
    onError: (err, _, ctx) => {
      if (ctx?.previous) qc.setQueryData(["assets"], ctx.previous);
      push({ type: "error", message: err.message || "Delete failed" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["assets"] });
      qc.invalidateQueries({ queryKey: ["assetSummary"] });
      push({ type: "success", message: "Asset deleted" });
    },
  });

  // ----------------------------------
// 🗑️ Delete Multiple Assets (Bulk)
// ----------------------------------
const deleteBulkMutation = useMutation<
  void,
  Error,
  (string | number)[],
  { previous?: unknown }
>({
  mutationFn: async (ids) => AssetApiClient.bulkDeleteAssets(ids),

  onMutate: async (ids) => {
    await qc.cancelQueries({ queryKey: ["assets"] });

    const previous = qc.getQueryData(["assets"]);

    // Handle infinite query structure
    if (previous && typeof previous === "object" && "pages" in previous) {
      const prev = previous as {
        pages: { data: AssetDto[]; nextPage: boolean }[];
        pageParams: unknown[];
      };

      const updated = {
        ...prev,
        pages: prev.pages.map((page) => ({
          ...page,
          data: page.data.filter((a) => !ids.includes(a.id)),
        })),
      };

      qc.setQueryData(["assets"], updated);
    }

    return { previous };
  },

  onError: (err, _, ctx) => {
    if (ctx?.previous) qc.setQueryData(["assets"], ctx.previous);
    push({ type: "error", message: err.message || "Bulk delete failed" });
  },

  onSuccess: (_, ids) => {
    qc.invalidateQueries({ queryKey: ["assets"] });
    qc.invalidateQueries({ queryKey: ["assetSummary"] });
    push({
      type: "success",
      message: `${ids.length} asset(s) deleted successfully`,
    });
  },
});


  // ----------------------------------
  // 🧰 Utilities
  // ----------------------------------
  const resetForm = () => setFormData(assetDefaultForm);

  return {
    // --- Data ---
    assets,
    isLoading,
    isError,
    isFetchingNext,
    formData,
    setFormData,

    // --- Infinite Query Controls ---
    fetchNextPage: listQuery.fetchNextPage,
    hasNextPage: listQuery.hasNextPage,
    refetch: listQuery.refetch,

    // --- CRUD Actions ---
    getAsset,
    createAsset: createMutation.mutateAsync,
    updateAsset: updateMutation.mutateAsync,
    deleteAsset: deleteMutation.mutateAsync,
    deleteAssetsBulk: deleteBulkMutation.mutateAsync,

    // --- Summary (cached) ---
    assetSummary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    refetchSummary: summaryQuery.refetch,

    // --- Helpers ---
    resetForm,
  };
};
