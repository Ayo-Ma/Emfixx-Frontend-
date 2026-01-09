// app/api/workorders/add-part/route.ts
import { HistoryEntry, PartRef } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface AddPartBody {
  id: number;
  part: PartRef;
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AddPartBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (!body.part) return apiResponse(false, "Missing part", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const wo = workOrders[idx];
    wo.parts = Array.isArray(wo.parts) ? wo.parts : [];
    wo.parts.push(body.part);
    const now = new Date().toISOString();
    wo.lastUpdated = now;
    wo.history = wo.history ?? [];
    wo.history.unshift({ timestamp: now, action: "Part added", user: body.user ?? "system", note: JSON.stringify(body.part) } as HistoryEntry);

    workOrders[idx] = wo;
    writeDB(workOrders);
    return apiResponse(true, "Part added", wo, 200);
  } catch (err) {
    console.error("add-part failed:", err);
    return apiResponse(false, "Add part failed", null, 500);
  }
}
