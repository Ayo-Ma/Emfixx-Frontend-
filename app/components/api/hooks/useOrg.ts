"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrgApiClient } from "../libs/apiClient";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import type { OrgDto, OrgForm } from "../libs/types";

const ORG_KEY = "organization";

export const useOrgProfile = () =>
  useQuery<OrgDto>({
    queryKey: [ORG_KEY],
    queryFn: () => OrgApiClient.getProfile(),
  });

export const useUpdateOrgProfile = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation<OrgDto, Error, OrgForm>({
    mutationFn: (payload) => OrgApiClient.updateProfile(payload),
    onSuccess: () => {
      push({
        type: "success",
        message: "Organization profile updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: [ORG_KEY] });
    },
    onError: (err) => {
      push({
        type: "error",
        message: err.message || "Failed to update profile",
      });
    },
  });
};
