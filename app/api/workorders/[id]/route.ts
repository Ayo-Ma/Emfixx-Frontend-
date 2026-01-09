// app/api/workorders/[id]/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB, apiWorkOrderDto } from "../_db";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const woId = Number(id);
  if (Number.isNaN(woId)) return apiResponse(false, "Invalid id", null, 400);

  const workOrders = readDB();
  const wo = workOrders.find((w) => w.id === woId);
  if (!wo) return apiResponse(false, `Work order ${woId} not found`, null, 404);

  return apiResponse(true, "Work order fetched", wo, 200);
}

export type PatchWorkOrderBody = Partial<
  Pick<
    apiWorkOrderDto,
    | "title" | "type" | "category" | "priority" | "status"
    | "description" | "checklist" | "permits"
    | "startDate" | "endDate" | "duration"
    | "plannedDowntime" | "downtimeDuration"
    | "assignedPersonnel" | "supervisor" | "externalContractor"
    | "consumableTools" | "parts" | "images" | "documents"
    | "completionDate" | "completionNoteReq" | "actualLabourHourReq" | "supervisorApprovalReq"
    | "certificateReq" | "certificateSignatory"
  >
> & { _user?: string; _note?: string; completionNote?: string; actualLabourHour?: number; supervisorApproved?: boolean };

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const woId = Number(id);
    if (Number.isNaN(woId)) return apiResponse(false, "Invalid id", null, 400);

    const updates = (await request.json()) as PatchWorkOrderBody;
    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === woId);
    if (idx === -1) return apiResponse(false, `Work order ${woId} not found`, null, 404);

    const current = workOrders[idx];
    const now = new Date().toISOString();

    // If trying to set Completed, enforce closure requirements
    if (updates.status === "Completed") {
      if (current.completionNoteReq && !updates.completionNote && !("completionNote" in current)) {
        return apiResponse(false, "Completion note required to mark Completed", null, 400);
      }
      if (current.actualLabourHourReq && (updates.actualLabourHour == null && !("actualLabourHour" in current))) {
        return apiResponse(false, "Actual labour hours required to mark Completed", null, 400);
      }
      if (current.supervisorApprovalReq && !(updates.supervisorApproved || (current).supervisorApproved)) {
        return apiResponse(false, "Supervisor approval required to mark Completed", null, 400);
      }
      if (!updates.completionDate && !current.completionDate) updates.completionDate = now;
    }

    // Merge
    const merged: apiWorkOrderDto = {
      ...current,
      ...updates,
      lastUpdated: now,
    };

    // History entries
    merged.history = merged.history ?? [];
    const entries: HistoryEntry[] = [];

    if (updates.status && updates.status !== current.status) {
      entries.push({
        timestamp: now,
        action: `Status changed: ${current.status} → ${String(updates.status)}`,
        user: updates._user ?? "system",
        note: updates._note,
      });
    }

    if (updates.assignedPersonnel) {
      entries.push({
        timestamp: now,
        action: "Assigned personnel updated",
        user: updates._user ?? "system",
        note: (updates.assignedPersonnel as string[]).join(", "),
      });
    }

    if (updates._note) {
      entries.push({
        timestamp: now,
        action: "Note",
        user: updates._user ?? "system",
        note: updates._note,
      });
    }

    merged.history = [...entries, ...merged.history];

    workOrders[idx] = merged;
    writeDB(workOrders);

    return apiResponse(true, "Work order updated", merged, 200);
  } catch (err) {
    console.error("PATCH /api/workorders/[id] failed:", err);
    return apiResponse(false, "Failed to update work order", null, 500);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const woId = Number(id);
    if (Number.isNaN(woId)) return apiResponse(false, "Invalid id", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === woId);
    if (idx === -1) return apiResponse(false, `Work order ${woId} not found`, null, 404);

    const deleted = workOrders.splice(idx, 1)[0];
    writeDB(workOrders);
    return apiResponse(true, "Work order deleted", deleted, 200);
  } catch (err) {
    console.error("DELETE /api/workorders/[id] failed:", err);
    return apiResponse(false, "Failed to delete work order", null, 500);
  }
}
