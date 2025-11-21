import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface Asset {
  id: number;
  [key: string]: unknown;
}

const dbPath = path.join(process.cwd(), "app/db/mockAssets.json");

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

function writeDB(data: Asset[]): void {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Failed to write DB:", err);
  }
}

// --- GET /api/assets/[id] ---
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> } // ✅ must be Promise in Next.js 15
) {
  const { id } = await context.params; // ✅ unwrap params
  const assetId = Number(id);
  const assets = readDB();

  if (isNaN(assetId)) {
    return NextResponse.json(
      { success: false, message: "Invalid asset ID", statusCode: 400 },
      { status: 400 }
    );
  }

  if (assets.length === 0) {
    return NextResponse.json(
      { success: false, message: "No assets found in database", statusCode: 404 },
      { status: 404 }
    );
  }

  const asset = assets.find((a) => Number(a.id) === assetId);
  if (!asset) {
    return NextResponse.json(
      { success: false, message: `Asset with ID ${assetId} not found`, statusCode: 404 },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Asset fetched successfully",
      data: asset,
      statusCode: 200,
    },
    { status: 200 }
  );
}

// --- PATCH /api/assets/[id] ---
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params; // ✅ unwrap params
    const assetId = Number(id);
    const updates = await request.json();
    const assets = readDB();

    if (isNaN(assetId)) {
      return NextResponse.json(
        { success: false, message: "Invalid asset ID", statusCode: 400 },
        { status: 400 }
      );
    }

    if (assets.length === 0) {
      return NextResponse.json(
        { success: false, message: "No assets found in database", statusCode: 404 },
        { status: 404 }
      );
    }

    const index = assets.findIndex((a) => a.id === assetId);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: `Asset with ID ${assetId} not found`, statusCode: 404 },
        { status: 404 }
      );
    }

    const updatedAsset = {
      ...assets[index],
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    assets[index] = updatedAsset;
    writeDB(assets);

    return NextResponse.json(
      {updatedAsset}
    );
  } catch (err) {
    console.error("Asset update failed:", err);
    return NextResponse.json(
      { success: false, message: "Failed to update asset", statusCode: 500 },
      { status: 500 }
    );
  }
}

// --- DELETE /api/assets/[id] ---
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params; // ✅ unwrap params
    const assetId = Number(id);
    const assets = readDB();

    if (isNaN(assetId)) {
      return NextResponse.json(
        { success: false, message: "Invalid asset ID", statusCode: 400 },
        { status: 400 }
      );
    }

    if (assets.length === 0) {
      return NextResponse.json(
        { success: false, message: "No assets found in database", statusCode: 404 },
        { status: 404 }
      );
    }

    const index = assets.findIndex((a) => a.id === assetId);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: `Asset with ID ${assetId} not found`, statusCode: 404 },
        { status: 404 }
      );
    }

    const deleted = assets.splice(index, 1)[0];
    writeDB(assets);

    return NextResponse.json(
      {
        success: true,
        message: "Asset deleted successfully",
        data: deleted,
        statusCode: 200,
      },
      { status: 200 }
      
    );
  } catch (err) {
    console.error("Asset deletion failed:", err);
    return NextResponse.json(
      { success: false, message: "Failed to delete asset", statusCode: 500 },
      { status: 500 }
    );
  }
}
