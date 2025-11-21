import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { PartDto } from "app/components/inventory/libs/types";

const dbPath = path.join(process.cwd(), "app/db/mockParts.json");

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

function writeDB(data: PartDto[]) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function apiResponse(success: boolean, message: string, data: unknown = null, statusCode = 200) {
  return NextResponse.json({ success, message, data, statusCode }, { status: statusCode });
}

// --------------------------------------------------
// ⚙️ BULK UPDATE  →  PATCH /api/parts/bulk-update
// --------------------------------------------------
export async function PATCH(req: Request) {
  try {
    const { updates } = await req.json();

    if (!Array.isArray(updates) || updates.length === 0) {
      return apiResponse(false, "Invalid or empty 'updates' array", null, 400);
    }

    const parts = readDB();

    if (parts.length === 0) {
      return apiResponse(false, "No parts found in database", null, 404);
    }

    let updatedCount = 0;

    const updatedParts = parts.map((part: PartDto) => {
      const update = updates.find((u: PartDto) => u.id === part.id);
      if (update) {
        updatedCount++;
        return {
          ...part,
          ...update,
          lastUpdated: new Date().toISOString(),
        };
      }
      return part;
    });

    if (updatedCount === 0) {
      return apiResponse(false, "No matching parts found to update", null, 404);
    }

    writeDB(updatedParts);

    return apiResponse(true, "Parts updated successfully", {
      updatedCount,
      totalParts: updatedParts.length,
    });
  } catch (err) {
    console.error("Bulk update failed:", err);
    return apiResponse(false, "Failed to update parts", null, 500);
  }
}
