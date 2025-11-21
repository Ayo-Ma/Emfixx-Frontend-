import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { AssetDto } from "app/components/inventory/libs/types";

const dbPath = path.join(process.cwd(), "app/db/mockAssets.json");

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

function writeDB(data: AssetDto[]) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function apiResponse(success: boolean, message: string, data: unknown = null, statusCode = 200) {
  return NextResponse.json({ success, message, data, statusCode }, { status: statusCode });
}

// --------------------------------------------------
// 🛠️ BULK UPDATE  →  PATCH /api/assets/bulk-update
// --------------------------------------------------
export async function PATCH(req: Request) {
  try {
    const { updates } = await req.json();

    if (!Array.isArray(updates) || updates.length === 0) {
      return apiResponse(false, "Invalid or empty 'updates' array", null, 400);
    }

    const assets = readDB();

    if (assets.length === 0) {
      return apiResponse(false, "No assets found in database", null, 404);
    }

    let updatedCount = 0;

    const updatedAssets = assets.map((asset: AssetDto) => {
      const update = updates.find((u: AssetDto) => u.id === asset.id);
      if (update) {
        updatedCount++;
        return {
          ...asset,
          ...update,
          lastUpdated: new Date().toISOString(),
        };
      }
      return asset;
    });

    if (updatedCount === 0) {
      return apiResponse(false, "No matching assets found to update", null, 404);
    }

    writeDB(updatedAssets);

    return apiResponse(true, "Assets updated successfully", {
      updatedCount,
      totalAssets: updatedAssets.length,
    });
  } catch (err) {
    console.error("Bulk update failed:", err);
    return apiResponse(false, "Failed to update assets", null, 500);
  }
}
