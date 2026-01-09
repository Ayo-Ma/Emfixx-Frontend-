// app/api/workorders/upload-file/route.ts
import { FileRef, HistoryEntry } from "app/components/workoders/libs/types";
import { apiResponse, readDB, writeDB } from "../_db";

interface UploadFileBody {
  id: number;
  file: FileRef;
  fileType?: "image" | "document";
  user?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as UploadFileBody;
    if (!body.id) return apiResponse(false, "Missing id", null, 400);
    if (!body.file || !body.file.url) return apiResponse(false, "Missing file object", null, 400);

    const workOrders = readDB();
    const idx = workOrders.findIndex((w) => w.id === body.id);
    if (idx === -1) return apiResponse(false, `Work order ${body.id} not found`, null, 404);

    const wo = workOrders[idx];
    const now = new Date().toISOString();
    const fileRef: FileRef = {
      name: body.file.name,
      url: body.file.url,
      type: body.file.type,
      size: body.file.size,
      uploadedAt: body.file.uploadedAt ?? now,
    };

    if (body.fileType === "document") {
      wo.documents = Array.isArray(wo.documents) ? wo.documents : [];
      wo.documents.push(fileRef);
    } else {
      wo.images = Array.isArray(wo.images) ? wo.images : [];
      wo.images.push(fileRef);
    }

    wo.lastUpdated = now;
    wo.history = wo.history ?? [];
    wo.history.unshift({ timestamp: now, action: `File uploaded (${body.fileType ?? "image"})`, user: body.user ?? "system", note: fileRef.name } as HistoryEntry);

    workOrders[idx] = wo;
    writeDB(workOrders);
    return apiResponse(true, "File attached", fileRef, 201);
  } catch (err) {
    console.error("upload-file failed:", err);
    return apiResponse(false, "Upload file failed", null, 500);
  }
}
