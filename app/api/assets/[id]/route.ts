import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface Asset {
  id: number;
  [key: string]: unknown;
}

const dbPath = path.join(process.cwd(), "app/db/mockAssets.json");

// --- Safe DB Read ---
function readDB(): Asset[] {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to read DB:", err);
    return [];
  }
}

// --- Safe DB Write ---
function writeDB(data: Asset[]): void {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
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

// --- GET /api/assets/[id] ---
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    const assets = readDB();

    if (assets.length === 0) {
      return apiResponse(false, "No assets found in database", null, 404);
    }

    const asset = assets.find((a) => a.id === id);
    if (!asset) {
      return apiResponse(false, "Asset not found", null, 404);
    }

    return apiResponse(true, "Asset retrieved successfully", asset, 200);
  } catch (err) {
    console.error("Asset retrieval failed:", err);
    return apiResponse(false, "Failed to fetch asset", null, 500);
  }
}

// --- PATCH /api/assets/[id] ---
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const updates = await request.json();
    const assets = readDB();

    if (assets.length === 0) {
      return apiResponse(false, "No assets found in database", null, 404);
    }

    const index = assets.findIndex((a) => a.id === Number(id));
    if (index === -1) {
      return apiResponse(false, "Asset not found", null, 404);
    }

    const updatedAsset = {
      ...assets[index],
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    assets[index] = updatedAsset;
    writeDB(assets);

    return apiResponse(true, "Asset updated successfully", updatedAsset, 200);
  } catch (err) {
    console.error("Asset update failed:", err);
    return apiResponse(false, "Failed to update asset", null, 500);
  }
}

// --- DELETE /api/assets/[id] ---
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    const assets = readDB();

    if (assets.length === 0) {
      return apiResponse(false, "No assets found in database", null, 404);
    }

    const index = assets.findIndex((a) => a.id === id);
    if (index === -1) {
      return apiResponse(false, "Asset not found", null, 404);
    }

    const deleted = assets.splice(index, 1)[0];
    writeDB(assets);

    return apiResponse(true, "Asset deleted successfully", deleted, 200);
  } catch (err) {
    console.error("Asset deletion failed:", err);
    return apiResponse(false, "Failed to delete asset", null, 500);
  }
}
