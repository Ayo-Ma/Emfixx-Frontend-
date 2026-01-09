import { apiResponse, apiWorkOrderDto, readDB, writeDB, VALID_STATUSES } from "../_db";

interface BulkStatusBody {
  ids: number[];
  status: apiWorkOrderDto["status"];   // <-- Correctly typed
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BulkStatusBody;

    if (!Array.isArray(body.ids) || body.ids.length === 0)
      return apiResponse(false, "Invalid ids", null, 400);

    if (!body.status)
      return apiResponse(false, "Missing status", null, 400);

    if (!VALID_STATUSES.includes(body.status))
      return apiResponse(false, "Invalid status", null, 400);

    const workOrders = readDB() as apiWorkOrderDto[];
    const now = new Date().toISOString();

    const updated: number[] = [];
    const skipped: { id: number; reason: string }[] = [];

    const result: apiWorkOrderDto[] = workOrders.map((wo) => {
      if (!body.ids.includes(wo.id)) return wo;

      if (body.status === "Completed") {
        const hasCompletionNote = wo.history?.some(
          (h) => h.action === "Completion note"
        ) || Boolean(wo.completionNote);

        if (wo.completionNoteReq && !hasCompletionNote) {
          skipped.push({ id: wo.id, reason: "completionNote required" });
          return wo;
        }

        const hasActualLabourHour = wo.actualLabourHour != null;

        if (wo.actualLabourHourReq && !hasActualLabourHour) {
          skipped.push({ id: wo.id, reason: "actualLabourHour required" });
          return wo;
        }

        if (wo.supervisorApprovalReq && wo.supervisorApproved !== true) {
          skipped.push({ id: wo.id, reason: "supervisor approval required" });
          return wo;
        }
      }

      const prevStatus = wo.status;

      const updatedWO: apiWorkOrderDto = {
        ...wo,
        status: body.status,
        lastUpdated: now,
        history: [
          {
            timestamp: now,
            action: `Status changed: ${prevStatus} → ${body.status}`,
            user: body.user ?? "system",
          },
          ...(wo.history ?? []),
        ],
      };

      updated.push(wo.id);
      return updatedWO;
    });

    writeDB(result);

    return apiResponse(
      true,
      "Bulk status update complete",
      { updated, skipped },
      200
    );
  } catch (err) {
    console.error("bulk-status failed:", err);
    return apiResponse(false, "Bulk status update failed", null, 500);
  }
}
