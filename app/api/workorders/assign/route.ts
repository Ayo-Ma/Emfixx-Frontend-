// app/api/workorders/assign/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface AssignBody {
  id: number;
  assignedPersonnel: string[];
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssignBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (!Array.isArray(body.assignedPersonnel) || body.assignedPersonnel.length === 0) return apiResponse(false, "assignedPersonnel required", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const wo = workOrders[idx];

    if (!["Open", "In Progress"].includes(wo.status)) {
      return apiResponse(false, `Cannot assign personnel when status is ${wo.status}`, null, 400);
    }

    wo.assignedPersonnel = body.assignedPersonnel;
    const now = new Date().toISOString();
    wo.lastUpdated = now;
    wo.history = wo.history ?? [];
    wo.history.unshift({
      timestamp: now,
      action: "Assigned personnel updated",
      user: body.user ?? "system",
      note: body.assignedPersonnel.join(", "),
    } as HistoryEntry);

    workOrders[idx] = wo;
    writeDB(workOrders);
    return apiResponse(true, "Personnel assigned", wo, 200);
  } catch (err) {
    console.error("assign failed:", err);
    return apiResponse(false, "Assign failed", null, 500);
  }
}
