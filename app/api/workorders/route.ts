// app/api/workorders/route.ts
import { NextResponse } from "next/server";
import { readDB, writeDB, apiResponse, apiWorkOrderDto} from "./_db";
import { HistoryEntry } from "app/components/workoders/libs/types";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const pageSize = Number(url.searchParams.get("pageSize") ?? "10");
    const title = url.searchParams.get("title") ?? undefined;
    const type = url.searchParams.get("type") ?? undefined;
    const priority = url.searchParams.get("priority") ?? undefined;
    const status = url.searchParams.get("status") ?? undefined;
    const requestedBy = url.searchParams.get("requestedBy") ?? undefined;
    const sortBy = url.searchParams.get("sortBy") ?? "title";
    const order = url.searchParams.get("order") === "desc" ? "desc" : "asc";

    let workOrders = readDB();

    if (title) {
      const q = title.toLowerCase();
      workOrders = workOrders.filter((w) => w.title.toLowerCase().includes(q));
    }
    if (type) workOrders = workOrders.filter((w) => w.type.toLowerCase() === type.toLowerCase());
    if (priority) workOrders = workOrders.filter((w) => w.priority.toLowerCase() === priority.toLowerCase());
    if (status) workOrders = workOrders.filter((w) => w.status.toLowerCase() === status.toLowerCase());
    if (requestedBy) workOrders = workOrders.filter((w) => w.requestedBy.toLowerCase() === requestedBy.toLowerCase());

    // sorting (string-based fields)
    workOrders.sort((a, b) => {
      const valA = String((a as Record<string, unknown>)[sortBy] ?? "").toLowerCase();
      const valB = String((b as Record<string, unknown>)[sortBy] ?? "").toLowerCase();
      if (valA < valB) return order === "asc" ? -1 : 1;
      if (valA > valB) return order === "asc" ? 1 : -1;
      return 0;
    });

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = workOrders.slice(start, end);

    return NextResponse.json({
      data,
      nextPage: end < workOrders.length,
      total: workOrders.length,
      page,
      pageSize,
      sortBy,
      order,
    });
  } catch (err) {
    console.error("GET /api/workorders failed:", err);
    return apiResponse(false, "Failed to fetch work orders", null, 500);
  }
}

export interface CreateWorkOrderBody extends Partial<apiWorkOrderDto> {
  // allow partial for creation but will populate defaults
  id: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateWorkOrderBody;
    const workOrders = readDB();

    const nextId = workOrders.length > 0 ? Math.max(...workOrders.map((w) => w.id)) + 1 : 1;
    const now = new Date().toISOString();

    const newWO: apiWorkOrderDto = {
      id: nextId,
      title: body.title ?? "Untitled",
      type: body.type ?? "Corrective",
      category: body.category ?? "General",
      priority: body.priority ?? "Low",
      status: body.status ?? "Open",
      requestedBy: body.requestedBy ?? "system",
      requestedDate: body.requestedDate ?? now,
      location: body.location ?? "",
      facility: body.facility ?? "",
      section: body.section ?? "",
      assets: Array.isArray(body.assets) ? body.assets : [],
      description: body.description ?? "",
      checklist: Array.isArray(body.checklist) ? body.checklist : [],
      permits: Array.isArray(body.permits) ? body.permits : [],
      approvalPersonnel: Array.isArray(body.approvalPersonnel) ? body.approvalPersonnel : [],
      startDate: body.startDate,
      endDate: body.endDate,
      duration: body.duration,
      plannedDowntime: !!body.plannedDowntime,
      downtimeDuration: body.downtimeDuration,
      assignedPersonnel: Array.isArray(body.assignedPersonnel) ? body.assignedPersonnel : [],
      supervisor: body.supervisor,
      externalContractor: body.externalContractor,
      consumableTools: body.consumableTools,
      parts: Array.isArray(body.parts) ? body.parts : [],
      images: Array.isArray(body.images) ? body.images : [],
      documents: Array.isArray(body.documents) ? body.documents : [],
      completionNoteReq: !!body.completionNoteReq,
      actualLabourHourReq: !!body.actualLabourHourReq,
      supervisorApprovalReq: !!body.supervisorApprovalReq,
      completionDate: body.completionDate,
      certificateReq: !!body.certificateReq,
      certificateSignatory: Array.isArray(body.certificateSignatory) ? body.certificateSignatory : [],
      history: [
        {
          timestamp: now,
          action: "Created",
          user: body.requestedBy ?? "system",
          note: body.description ?? "",
        } as HistoryEntry,
      ],
      lastUpdated: now,
    };

    workOrders.push(newWO);
    writeDB(workOrders);

    return apiResponse(true, "Work order created", newWO, 201);
  } catch (err) {
    console.error("POST /api/workorders failed:", err);
    return apiResponse(false, "Failed to create work order", null, 500);
  }
}
