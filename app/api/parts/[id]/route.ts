import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface Part {
  id: number;
  [key: string]: unknown;
}

const dbPath = path.join(process.cwd(), "app/db/mockParts.json");

function readDB(): Part[] {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to read Parts DB:", err);
    return [];
  }
}

function writeDB(data: Part[]): void {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Failed to write Parts DB:", err);
  }
}

// --- GET /api/parts/[id] ---
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const partId = Number(id);
  const parts = readDB();

  if (isNaN(partId)) {
    return NextResponse.json(
      { success: false, message: "Invalid part ID", statusCode: 400 },
      { status: 400 }
    );
  }

  if (parts.length === 0) {
    return NextResponse.json(
      { success: false, message: "No parts found in database", statusCode: 404 },
      { status: 404 }
    );
  }

  const part = parts.find((p) => Number(p.id) === partId);
  if (!part) {
    return NextResponse.json(
      { success: false, message: `Part with ID ${partId} not found`, statusCode: 404 },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Part fetched successfully",
      data: part,
      statusCode: 200,
    },
    { status: 200 }
  );
}

// --- PATCH /api/parts/[id] ---
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const partId = Number(id);
    const updates = await request.json();
    const parts = readDB();

    if (isNaN(partId)) {
      return NextResponse.json(
        { success: false, message: "Invalid part ID", statusCode: 400 },
        { status: 400 }
      );
    }

    if (parts.length === 0) {
      return NextResponse.json(
        { success: false, message: "No parts found in database", statusCode: 404 },
        { status: 404 }
      );
    }

    const index = parts.findIndex((p) => p.id === partId);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: `Part with ID ${partId} not found`, statusCode: 404 },
        { status: 404 }
      );
    }

    const updatedPart = {
      ...parts[index],
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    parts[index] = updatedPart;
    writeDB(parts);

    return NextResponse.json(
      {
        success: true,
        message: "Part updated successfully",
        data: updatedPart,
        statusCode: 200,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Part update failed:", err);
    return NextResponse.json(
      { success: false, message: "Failed to update part", statusCode: 500 },
      { status: 500 }
    );
  }
}

// --- DELETE /api/parts/[id] ---
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const partId = Number(id);
    const parts = readDB();

    if (isNaN(partId)) {
      return NextResponse.json(
        { success: false, message: "Invalid part ID", statusCode: 400 },
        { status: 400 }
      );
    }

    if (parts.length === 0) {
      return NextResponse.json(
        { success: false, message: "No parts found in database", statusCode: 404 },
        { status: 404 }
      );
    }

    const index = parts.findIndex((p) => p.id === partId);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: `Part with ID ${partId} not found`, statusCode: 404 },
        { status: 404 }
      );
    }

    const deleted = parts.splice(index, 1)[0];
    writeDB(parts);

    return NextResponse.json(
      {
        success: true,
        message: "Part deleted successfully",
        data: deleted,
        statusCode: 200,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Part deletion failed:", err);
    return NextResponse.json(
      { success: false, message: "Failed to delete part", statusCode: 500 },
      { status: 500 }
    );
  }
}
