// app/api/workorders/bulk-delete/route.ts
import { apiResponse, readDB, writeDB } from "../_db";

interface BulkDeleteBody {
  ids: number[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BulkDeleteBody;
    if (!Array.isArray(body.ids) || body.ids.length === 0) return apiResponse(false, "Invalid ids", null, 400);

    const workOrders = readDB();
    if (workOrders.length === 0) return apiResponse(false, "No work orders", null, 404);

    const remaining = workOrders.filter((w) => !body.ids.includes(w.id));
    const deletedCount = workOrders.length - remaining.length;
    if (deletedCount === 0) return apiResponse(false, "No matching work orders found", null, 404);

    writeDB(remaining);
    return apiResponse(true, "Work orders deleted", { deletedCount, remainingCount: remaining.length }, 200);
  } catch (err) {
    console.error("bulk-delete failed:", err);
    return apiResponse(false, "Bulk delete failed", null, 500);
  }
}
