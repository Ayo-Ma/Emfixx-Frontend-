// app/api/workorders/close/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface CloseBody {
  id: number;
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CloseBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const wo = workOrders[idx];

    if (wo.status !== "Completed") {
      return apiResponse(false, "Work order must be Completed before Close", null, 400);
    }

    const now = new Date().toISOString();
    wo.status = "Closed";
    wo.lastUpdated = now;
    wo.history = wo.history ?? [];
    wo.history.unshift({ timestamp: now, action: "Closed", user: body.user ?? "system" } as HistoryEntry);

    workOrders[idx] = wo;
    writeDB(workOrders);

    return apiResponse(true, "Work order closed", wo, 200);
  } catch (err) {
    console.error("close failed:", err);
    return apiResponse(false, "Close failed", null, 500);
  }
}
