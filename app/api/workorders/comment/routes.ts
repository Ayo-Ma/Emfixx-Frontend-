// app/api/workorders/comment/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface CommentBody {
  id: number;
  comment: string;
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CommentBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (!body.comment) return apiResponse(false, "Missing comment", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const now = new Date().toISOString();
    const entry: HistoryEntry = {
      timestamp: now,
      action: "Comment added",
      user: body.user ?? "system",
      note: body.comment,
    };

    const wo = workOrders[idx];
    wo.history = wo.history ?? [];
    wo.history.unshift(entry);
    wo.lastUpdated = now;

    workOrders[idx] = wo;
    writeDB(workOrders);

    return apiResponse(true, "Comment added", entry, 201);
  } catch (err) {
    console.error("comment failed:", err);
    return apiResponse(false, "Add comment failed", null, 500);
  }
}
