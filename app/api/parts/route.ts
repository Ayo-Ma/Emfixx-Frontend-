import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { PartDto } from "app/components/inventory/libs/types";

// --- Database path ---
const dbPath = path.resolve(process.cwd(), "app/db/mockParts.json");

// --- Safe DB Read ---
function readDB(): PartDto[] {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8").trim();
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Invalid or unreadable DB file. Reinitializing:", err);
    return [];
  }
}

// --- Safe DB Write ---
function writeDB(data: PartDto[]): void {
  try {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write DB:", err);
  }
}

// --- GET /api/parts ---
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);
    const name = searchParams.get("name")?.toLowerCase();
    const category = searchParams.get("category")?.toLowerCase();
    const status = searchParams.get("status")?.toLowerCase();
    const facility = searchParams.get("facility")?.toLowerCase();
    const section = searchParams.get("section")?.toLowerCase();
    const sortBy = searchParams.get("sortBy") || "name";
    const order = searchParams.get("order") === "desc" ? "desc" : "asc";

    let parts = readDB();

    // --- Filters ---
    if (name) parts = parts.filter(p => p.name?.toLowerCase().includes(name));
    if (category) parts = parts.filter(p => p.category?.toLowerCase() === category);
    if (status) parts = parts.filter(p => p.status?.toLowerCase() === status);
    if (facility) parts = parts.filter(p => p.facility?.toLowerCase() === facility);
    if (section) parts = parts.filter(p => p.section?.toLowerCase() === section);

    // --- Sorting ---
    parts.sort((a, b) => {
      const valA = (a[sortBy as keyof PartDto] ?? "").toString().toLowerCase();
      const valB = (b[sortBy as keyof PartDto] ?? "").toString().toLowerCase();
      if (valA < valB) return order === "asc" ? -1 : 1;
      if (valA > valB) return order === "asc" ? 1 : -1;
      return 0;
    });

    // --- Pagination ---
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = parts.slice(start, end);
    const nextPage = end < parts.length;

    return NextResponse.json({
      data,
      nextPage,
      total: parts.length,
      page,
      pageSize,
      sortBy,
      order,
    });
  } catch (err) {
    console.error("Failed to fetch parts:", err);
    return NextResponse.json({ error: "Failed to fetch parts" }, { status: 500 });
  }
}

// --- POST /api/parts ---
export async function POST(request: Request) {
  try {
    const body: PartDto = await request.json();
    let parts = readDB();

    if (!Array.isArray(parts)) parts = [];

    const nextId = parts.length > 0 ? Math.max(...parts.map(p => p.id || 0)) + 1 : 1;

    const newPart: PartDto = {
      ...body,
      id: nextId,
      lastUpdated: new Date().toISOString(),
    };

    parts.push(newPart);
    writeDB(parts);

    return NextResponse.json(newPart, { status: 201 });
  } catch (err) {
    console.error("Part creation failed:", err);
    return NextResponse.json({ error: "Failed to create part" }, { status: 500 });
  }
}
