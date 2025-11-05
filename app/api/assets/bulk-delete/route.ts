import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// --- Path to mock database ---
const dbPath = path.join(process.cwd(), "app/db/mockAssets.json");

export async function POST(req: Request) {
  try {
    const { ids } = await req.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { message: "Invalid or empty ids array" },
        { status: 400 }
      );
    }

    // --- Read existing data ---
    const raw = fs.readFileSync(dbPath, "utf-8");
    const assets = JSON.parse(raw);

    // --- Filter out deleted assets ---
    const remaining = assets.filter(
      (a: { id: number | string }) => !ids.includes(a.id)
    );

    // --- Save updated list ---
    fs.writeFileSync(dbPath, JSON.stringify(remaining, null, 2));

    return NextResponse.json({
      message: `Deleted ${assets.length - remaining.length} asset(s)`,
      deletedCount: assets.length - remaining.length,
    });
  } catch (err) {
    console.error("Bulk delete failed:", err);
    return NextResponse.json(
      { message: "Failed to delete assets" },
      { status: 500 }
    );
  }
}
