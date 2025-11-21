import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// --- Path to mock database ---
const dbPath = path.join(process.cwd(), "app/db/mockParts.json");

// --- Helper: Safe DB Read ---
function readDB() {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8");
    return JSON.parse(raw) || [];
  } catch (err) {
    console.error("Failed to read Parts DB:", err);
    return [];
  }
}

// --- Helper: Safe DB Write ---
function writeDB(data: unknown[]) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write Parts DB:", err);
  }
}

// --- Response Helper ---
function apiResponse(
  success: boolean,
  message: string,
  data: unknown = null,
  statusCode = 200
) {
  return NextResponse.json(
    { success, message, data, statusCode },
    { status: statusCode }
  );
}

// --------------------------------------------------
// 🗑️ BULK DELETE  →  POST /api/parts/bulk-delete
// --------------------------------------------------
export async function POST(req: Request) {
  try {
    const { ids } = await req.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return apiResponse(false, "Invalid or empty 'ids' array", null, 400);
    }

    const parts = readDB();

    if (parts.length === 0) {
      return apiResponse(false, "No parts found in database", null, 404);
    }

    const remaining = parts.filter(
      (p: { id: number | string }) => !ids.includes(p.id)
    );

    const deletedCount = parts.length - remaining.length;

    if (deletedCount === 0) {
      return apiResponse(false, "No matching parts found to delete", null, 404);
    }

    writeDB(remaining);

    return apiResponse(true, "Parts deleted successfully", {
      deletedCount,
      remainingCount: remaining.length,
    });
  } catch (err) {
    console.error("Bulk delete failed:", err);
    return apiResponse(false, "Failed to delete parts", null, 500);
  }
}
