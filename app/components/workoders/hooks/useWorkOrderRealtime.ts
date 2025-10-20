// app/components/workorders/hooks/useWorkOrderRealtime.ts
"use client";

import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../lib/ToastProvider";

/**
 * useWorkOrderRealtime
 * - Connects to a native WebSocket server (wss://...) defined by NEXT_PUBLIC_WS_URL
 * - Listens for messages about WorkOrder updates, and invalidates React Query caches
 * - Auto reconnects with exponential backoff
 *
 * Backend message contract (JSON):
 * {
 *   "type": "workorder.updated" | "workorder.signatory.updated" | "workorder.created",
 *   "payload": { "id": "WO-0001", ... }
 * }
 */
export const useWorkOrderRealtime = (opts?: { enabled?: boolean }) => {
  const queryClient = useQueryClient();
  const { push } = useToast();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<number>(0);
  const enabled = opts?.enabled ?? true;

  const handleMessage = useCallback(
    (msg: any) => {
      try {
        const data = JSON.parse(msg.data);
        const { type, payload } = data;

        // Invalidate workorder list/detailed queries appropriately
        if (type?.startsWith("workorder.")) {
          // Invalidate list & individual cache
          queryClient.invalidateQueries(["workorders"]);
          if (payload?.id) queryClient.invalidateQueries(["workorder", payload.id]);
        }

        // user-visible notifications
        if (type === "workorder.signatory.updated") {
          const id = payload?.id ?? payload?.workOrderId ?? "unknown";
          push({ type: "info", message: `Work Order ${id} updated (signatory)` });
        } else if (type === "workorder.updated") {
          push({ type: "info", message: `Work Order ${payload?.id ?? ""} updated` });
        } else if (type === "workorder.created") {
          push({ type: "success", message: `New Work Order ${payload?.id ?? ""} created` });
        }
      } catch (e) {
        console.warn("Realtime message parse failed", e);
      }
    },
    [queryClient, push]
  );

  useEffect(() => {
    if (!enabled) return;

    const url = process.env.NEXT_PUBLIC_WS_URL;
    if (!url) {
      console.warn("NEXT_PUBLIC_WS_URL not set — realtime disabled");
      return;
    }

    let closedByUser = false;
    let backoff = 1000;

    const connect = () => {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectRef.current = 0;
        backoff = 1000;
        // optional: identify user session if token available
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
        if (token) {
          ws.send(JSON.stringify({ type: "auth", token }));
        }
      };

      ws.onmessage = (msg) => handleMessage(msg);

      ws.onerror = (err) => {
        console.error("WebSocket error", err);
      };

      ws.onclose = (ev) => {
        wsRef.current = null;
        if (closedByUser) return;
        // reconnect with exponential backoff
        reconnectRef.current++;
        setTimeout(() => {
          backoff = Math.min(backoff * 2, 30000);
          connect();
        }, backoff);
      };
    };

    connect();

    return () => {
      closedByUser = true;
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [enabled, handleMessage]);

  // explicit send helper
  const send = useCallback((payload: any) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(payload));
    return true;
  }, []);

  return { send, isConnected: !!wsRef.current };
};
export default useWorkOrderRealtime;
// --- IGNORE ---   