import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const dbPath = path.join(process.cwd(), "app/db/mockParts.json");

function readParts() {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8").trim();
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Invalid or unreadable mockParts.json:", err);
    return [];
  }
}

export async function GET() {
  try {
    const parts = readParts();

    if (parts.length === 0) {
      return NextResponse.json({
        message: "No parts found",
        total: 0,
        inStock: 0,
        lowStock: 0,
        outOfStock: 0,
        reserved: 0,
        defective: 0,
      });
    }

    const total = parts.length;
    const inStock = parts.filter((p) => p.status === "In Stock").length;
    const lowStock = parts.filter((p) => p.status === "Low Stock").length;
    const outOfStock = parts.filter((p) => p.status === "Out of Stock").length;
    const reserved = parts.filter((p) => p.status === "Reserved").length;
    const defective = parts.filter((p) => p.status === "Defective").length;

    return NextResponse.json({
      total,
      inStock,
      lowStock,
      outOfStock,
      reserved,
      defective,
    });
  } catch (error) {
    console.error("Error generating parts summary:", error);
    return NextResponse.json(
      { message: "Failed to fetch parts summary" },
      { status: 500 }
    );
  }
}
