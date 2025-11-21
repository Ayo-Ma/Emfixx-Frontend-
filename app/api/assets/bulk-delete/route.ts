import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// --- Path to mock database ---
const dbPath = path.join(process.cwd(), "app/db/mockAssets.json");

// --- Helper: Safe DB Read ---
function readDB() {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8");
    return JSON.parse(raw) || [];
  } catch (err) {
    console.error("Failed to read DB:", err);
    return [];
  }
}

// --- Helper: Safe DB Write ---
function writeDB(data: unknown[]) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write DB:", err);
  }
}

// --- ASP.NET-style Response Helper ---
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
// 🗑️ BULK DELETE  →  POST /api/assets/bulk-delete
// --------------------------------------------------
export async function POST(req: Request) {
  try {
    const { ids } = await req.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return apiResponse(false, "Invalid or empty 'ids' array", null, 400);
    }

    const assets = readDB();

    if (assets.length === 0) {
      return apiResponse(false, "No assets found in database", null, 404);
    }

    const remaining = assets.filter(
      (a: { id: number | string }) => !ids.includes(a.id)
    );

    const deletedCount = assets.length - remaining.length;

    if (deletedCount === 0) {
      return apiResponse(false, "No matching assets found to delete", null, 404);
    }

    writeDB(remaining);

    return apiResponse(true, "Assets deleted successfully", {
      deletedCount,
      remainingCount: remaining.length,
    });
  } catch (err) {
    console.error("Bulk delete failed:", err);
    return apiResponse(false, "Failed to delete assets", null, 500);
  }
}
