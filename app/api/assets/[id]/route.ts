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
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const assets = readDB();

  if (assets.length === 0) {
    return NextResponse.json(
      { error: "No assets found in database" },
      { status: 404 }
    );
  }

  const asset = assets.find((a) => a.id === id);
  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  return NextResponse.json(asset);
}

// --- PATCH /api/assets/[id] ---
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> } // <- note Promise here
) {
  try {
    const { id } = await context.params; // ✅ unwrap params
    const updates = await request.json();
    const assets = readDB();

    if (assets.length === 0) {
      return NextResponse.json(
        { error: "No assets found in database" },
        { status: 404 }
      );
    }

    const index = assets.findIndex((a) => a.id === Number(id));
    if (index === -1) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const updatedAsset = {
      ...assets[index],
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    assets[index] = updatedAsset;
    writeDB(assets);

    return NextResponse.json(updatedAsset);
  } catch (err) {
    console.error("Asset update failed:", err);
    return NextResponse.json(
      { error: "Failed to update asset" },
      { status: 500 }
    );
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
      return NextResponse.json(
        { error: "No assets found in database" },
        { status: 404 }
      );
    }

    const index = assets.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const deleted = assets.splice(index, 1)[0];
    writeDB(assets);

    return NextResponse.json({ message: "Asset deleted", deleted });
  } catch (err) {
    console.error("Asset deletion failed:", err);
    return NextResponse.json(
      { error: "Failed to delete asset" },
      { status: 500 }
    );
  }
}
