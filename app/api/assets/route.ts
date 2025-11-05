import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { AssetDto } from "app/components/inventory/libs/types";

interface Asset extends AssetDto {
  [key: string]: unknown;
}

// --- Database path ---
const dbPath = path.resolve(process.cwd(), "app/db/mockAssets.json");

// --- Safe DB Read ---
function readDB(): Asset[] {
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
function writeDB(data: Asset[]): void {
  try {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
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

// --- GET /api/assets ---
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);
    const name = searchParams.get("name")?.toLowerCase();
    const category = searchParams.get("category")?.toLowerCase();
    const status = searchParams.get("status")?.toLowerCase();
    const sortBy = searchParams.get("sortBy") || "name";
    const order = searchParams.get("order") === "desc" ? "desc" : "asc";

    let assets = readDB();

    // --- Filters ---
    if (name) assets = assets.filter(a => a.name?.toLowerCase().includes(name));
    if (category) assets = assets.filter(a => a.category?.toLowerCase() === category);
    if (status) assets = assets.filter(a => a.status?.toLowerCase() === status);

    // --- Sorting ---
    assets.sort((a, b) => {
      const valA = (a[sortBy] ?? "").toString().toLowerCase();
      const valB = (b[sortBy] ?? "").toString().toLowerCase();
      if (valA < valB) return order === "asc" ? -1 : 1;
      if (valA > valB) return order === "asc" ? 1 : -1;
      return 0;
    });

    // --- Pagination ---
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = assets.slice(start, end);
    const nextPage = end < assets.length;

    return apiResponse(true, "Assets fetched successfully", {
      data,
      pagination: {
        total: assets.length,
        page,
        pageSize,
        hasNextPage: nextPage,
      },
      sort: { sortBy, order },
    });
  } catch (err) {
    console.error("Failed to fetch assets:", err);
    return apiResponse(false, "Failed to fetch assets", null, 500);
  }
}

// --- POST /api/assets ---
export async function POST(request: Request) {
  try {
    const body: Asset = await request.json();
    let assets = readDB();

    if (!Array.isArray(assets)) assets = [];

    const nextId =
      assets.length > 0 ? Math.max(...assets.map(a => Number(a.id) || 0)) + 1 : 1;

    const newAsset: Asset = {
      ...body,
      id: nextId,
      lastUpdated: new Date().toISOString(),
    };

    assets.push(newAsset);
    writeDB(assets);

    return apiResponse(true, "Asset created successfully", newAsset, 201);
  } catch (err) {
    console.error("Asset creation failed:", err);
    return apiResponse(false, "Failed to create asset", null, 500);
  }
}
