// app/api/workorders/reject/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface RejectBody {
  id: number;
  user: string;
  note?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RejectBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (!body.user) return apiResponse(false, "Missing user", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const now = new Date().toISOString();
    const wo = workOrders[idx];
    wo.history = wo.history ?? [];
    wo.history.unshift({ timestamp: now, action: "Rejected", user: body.user, note: body.note } as HistoryEntry);
    wo.lastUpdated = now;

    workOrders[idx] = wo;
    writeDB(workOrders);

    return apiResponse(true, "Work order rejected", wo, 200);
  } catch (err) {
    console.error("reject failed:", err);
    return apiResponse(false, "Reject failed", null, 500);
  }
}
