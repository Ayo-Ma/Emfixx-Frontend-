"use client";

import { useState } from "react";
import {
  useQueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { partDefaultForm, PartDto, PartForm } from "../libs/types";
import { PartApiClient, validatePartForm } from "../libs/apiClient";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

export const useParts = () => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [formData, setFormData] = useState<PartForm>(partDefaultForm);

  // ----------------------------------
  // 📜 Infinite List Query
  // ----------------------------------
  const listQuery = useInfiniteQuery<
    { data: PartDto[]; nextPage: boolean },
    Error
  >({
    queryKey: ["parts"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === "number" ? pageParam : 1;
      return await PartApiClient.listParts(page, 50);
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.nextPage ? allPages.length + 1 : undefined,
    staleTime: 60 * 1000,
  });

  const parts = listQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const isLoading = listQuery.isLoading;
  const isFetchingNext = listQuery.isFetchingNextPage;
  const isError = listQuery.isError;

  // ----------------------------------
  // 📊 Get Part Summary (Cached)
  // ----------------------------------
  const summaryQuery = useQuery({
    queryKey: ["partSummary"],
    queryFn: async () => {
      if (!PartApiClient.getPartSummary)
        throw new Error("getPartSummary is not implemented");
      return await PartApiClient.getPartSummary();
    },
    staleTime: 60 * 1000, // cache for 1 min
    refetchOnWindowFocus: false,
    meta: {
      errorMessage: "Failed to fetch part summary",
    },
  });

  // ----------------------------------
  // 🔍 Get Single Part
  // ----------------------------------
  const getPart = async (id: number): Promise<PartDto> => {
    return PartApiClient.getPart(id);
  };

  // ----------------------------------
  // ➕ Create Part
  // ----------------------------------
  const createMutation = useMutation<PartDto, Error, PartForm>({
    mutationFn: async (payload) => {
      const { isValid } = validatePartForm(payload);
      if (!isValid) throw new Error("Validation failed");
      return PartApiClient.createPart(payload);
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["parts"] });
      qc.invalidateQueries({ queryKey: ["partSummary"] });
      push({ type: "success", message: `Part "${res.name}" created` });
    },
    onError: (err) =>
      push({ type: "error", message: err.message || "Create failed" }),
  });

  // ----------------------------------
  // 🛠️ Update Part
  // ----------------------------------
  const updateMutation = useMutation<
    PartDto,
    Error,
    { id: number; payload: Partial<PartForm> }
  >({
    mutationFn: async ({ id, payload }) =>
      PartApiClient.updatePart(id, payload),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["parts"] });
      qc.invalidateQueries({ queryKey: ["partSummary"] });
      push({ type: "success", message: `Part "${res.name}" updated` });
    },
    onError: (err) =>
      push({ type: "error", message: err.message || "Update failed" }),
  });

  // ----------------------------------
  // 🗑️ Delete Single Part
  // ----------------------------------
  const deleteMutation = useMutation<
    void,
    Error,
    number,
    { previous: PartDto[] }
  >({
    mutationFn: async (id) => PartApiClient.deletePart(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["parts"] });
      const previous = qc.getQueryData<PartDto[]>(["parts"]) ?? [];
      qc.setQueryData(["parts"], previous.filter((p) => p.id !== id));
      return { previous };
    },
    onError: (err, _, ctx) => {
      if (ctx?.previous) qc.setQueryData(["parts"], ctx.previous);
      push({ type: "error", message: err.message || "Delete failed" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["parts"] });
      qc.invalidateQueries({ queryKey: ["partSummary"] });
      push({ type: "success", message: "Part deleted" });
    },
  });

  // ----------------------------------
  // 🗑️ Delete Multiple Parts (Bulk)
  // ----------------------------------
  const deleteBulkMutation = useMutation<
    void,
    Error,
    (number)[],
    { previous?: unknown }
  >({
    mutationFn: async (ids) => PartApiClient.bulkDeleteParts(ids),

    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: ["parts"] });

      const previous = qc.getQueryData(["parts"]);

      // Handle infinite query structure
      if (previous && typeof previous === "object" && "pages" in previous) {
        const prev = previous as {
          pages: { data: PartDto[]; nextPage: boolean }[];
          pageParams: unknown[];
        };

        const updated = {
          ...prev,
          pages: prev.pages.map((page) => ({
            ...page,
            data: page.data.filter((p) => !ids.includes(p.id)),
          })),
        };

        qc.setQueryData(["parts"], updated);
      }

      return { previous };
    },

    onError: (err, _, ctx) => {
      if (ctx?.previous) qc.setQueryData(["parts"], ctx.previous);
      push({ type: "error", message: err.message || "Bulk delete failed" });
    },

    onSuccess: (_, ids) => {
      qc.invalidateQueries({ queryKey: ["parts"] });
      qc.invalidateQueries({ queryKey: ["partSummary"] });
      push({
        type: "success",
        message: `${ids.length} part(s) deleted successfully`,
      });
    },
  });

  // ----------------------------------
  // 🧰 Utilities
  // ----------------------------------
  const resetForm = () => setFormData(partDefaultForm);

  return {
    // --- Data ---
    parts,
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
    getPart,
    createPart: createMutation.mutateAsync,
    updatePart: updateMutation.mutateAsync,
    deletePart: deleteMutation.mutateAsync,
    deletePartsBulk: deleteBulkMutation.mutateAsync,

    // --- Summary (cached) ---
    partSummary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    refetchSummary: summaryQuery.refetch,

    // --- Helpers ---
    resetForm,
  };
};
