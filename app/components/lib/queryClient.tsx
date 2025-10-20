// components/inventory/queryClient.tsx
"use client";
import React, { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const qc = new QueryClient();

export const QueryClientProviderWrapper: React.FC<{ children: ReactNode }> = ({ children }) => {
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
};
