import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const dbPath = path.join(process.cwd(), "app/db/mockAssets.json");

function readAssets() {
  try {
    if (!fs.existsSync(dbPath)) return [];
    const raw = fs.readFileSync(dbPath, "utf-8").trim();
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Invalid or unreadable mockAssets.json:", err);
    return [];
  }
}

export async function GET() {
  try {
    const assets = readAssets();

    if (assets.length === 0) {
      return NextResponse.json({
        message: "No assets found",
        total: 0,
        active: 0,
        faulty: 0,
        underMaintenance: 0,
        inactive: 0,
        decommissioned: 0,
      });
    }

    const total = assets.length;
    const active = assets.filter((a) => a.status === "Active").length;
    const faulty = assets.filter((a) => a.status === "Faulty").length;
    const decommissioned = assets.filter((a) => a.status === "Decommissioned").length;
    const underMaintenance = assets.filter(
      (a) => a.status === "Under Maintenance" || a.status === "Maintenance"
    ).length;
    const inactive = assets.filter((a) => a.status === "Inactive").length;

    return NextResponse.json({
      total,
      active,
      faulty,
      underMaintenance,
      inactive,
      decommissioned,
    });
  } catch (error) {
    console.error("Error generating asset summary:", error);
    return NextResponse.json(
      { message: "Failed to fetch asset summary" },
      { status: 500 }
    );
  }
}
