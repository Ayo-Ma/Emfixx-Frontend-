// app/api/workorders/remove-part/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface RemovePartBody {
  id: number;
  partId: number;
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RemovePartBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (body.partId == null) return apiResponse(false, "Missing partId", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const wo = workOrders[idx];
    if (!Array.isArray(wo.parts) || wo.parts.length === 0) return apiResponse(false, "No parts attached", null, 404);

    const before = wo.parts.length;
    wo.parts = wo.parts.filter((p) => p.id !== body.partId);
    const after = wo.parts.length;

    if (before === after) return apiResponse(false, "Part not found on work order", null, 404);

    const now = new Date().toISOString();
    wo.lastUpdated = now;
    wo.history = wo.history ?? [];
    wo.history.unshift({ timestamp: now, action: "Part removed", user: body.user ?? "system", note: `partId:${body.partId}` } as HistoryEntry);

    workOrders[idx] = wo;
    writeDB(workOrders);

    return apiResponse(true, "Part removed", wo, 200);
  } catch (err) {
    console.error("remove-part failed:", err);
    return apiResponse(false, "Remove part failed", null, 500);
  }
}
