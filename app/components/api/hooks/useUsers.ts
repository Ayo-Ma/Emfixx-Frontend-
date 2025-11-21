"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UserApiClient } from "../libs/apiClient";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import type { UserDto, UserForm } from "../libs/types";

const USERS_KEY = "users";
const USER_KEY = "user";

export const useListUsers = (page = 1, pageSize = 20) =>
  useQuery({
    queryKey: [USERS_KEY, { page, pageSize }],
    queryFn: () => UserApiClient.listUsers(page, pageSize),
  });

export const useUser = (id?: string | number) =>
  useQuery({
    queryKey: [USER_KEY, id],
    queryFn: () => (id ? UserApiClient.getUser(id) : null),
    enabled: !!id,
  });

export const useCreateUser = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UserForm) => UserApiClient.createUser(payload),
    onSuccess: () => {
      push({ type: "success", message: "User created successfully" });
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to create user";
      push({ type: "error", message });
    },
  });
};

export const useUpdateUser = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string | number;
      data: Partial<UserDto>;
    }) => UserApiClient.updateUser(id, data),
    onSuccess: () => {
      push({ type: "success", message: "User updated successfully" });
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to update user";
      push({ type: "error", message });
    },
  });
};

export const useDeleteUser = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => UserApiClient.deleteUser(id),
    onSuccess: () => {
      push({ type: "success", message: "User deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to delete user";
      push({ type: "error", message });
    },
  });
};

export const useBulkDeleteUsers = () => {
  const { push } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    // mutationFn: (ids: (string | number)[]) => UserApiClient.bulkDeleteUsers(ids),
    onSuccess: () => {
      push({ type: "success", message: "Selected users deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to delete selected users";
      push({ type: "error", message });
    },
  });
};
