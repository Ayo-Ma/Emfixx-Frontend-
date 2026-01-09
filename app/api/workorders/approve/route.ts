// app/api/workorders/approve/route.ts
import { HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface ApproveBody {
  id: number;
  user: string;
  note?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ApproveBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (!body.user) return apiResponse(false, "Missing user", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const now = new Date().toISOString();
    const wo = workOrders[idx];

    if (wo.certificateReq) {
      const signerIndex = wo.certificateSignatory.findIndex((s) => s.name === body.user);
      if (signerIndex >= 0) {
        wo.certificateSignatory[signerIndex].signed = true;
        wo.certificateSignatory[signerIndex].signedAt = now;
      } else {
        wo.certificateSignatory.push({ id: body.id, name: body.user, role: "", email: "", signed: true, signedAt: now });
      }
    }

    wo.history = wo.history ?? [];
    wo.history.unshift({ timestamp: now, action: "Approved", user: body.user, note: body.note } as HistoryEntry);
    wo.lastUpdated = now;

    workOrders[idx] = wo;
    writeDB(workOrders);

    return apiResponse(true, "Work order approved", wo, 200);
  } catch (err) {
    console.error("approve failed:", err);
    return apiResponse(false, "Approve failed", null, 500);
  }
}
