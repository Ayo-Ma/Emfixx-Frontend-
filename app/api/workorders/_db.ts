// shared DB helpers and types for workorders endpoints
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { WorkOrderDto,  } from "app/components/workoders/libs/types";

export const DB_PATH = path.join(process.cwd(), "app/db/mockWorkOrders.json");

export function readDB(): apiWorkOrderDto[] {
  try {
    if (!fs.existsSync(DB_PATH)) return [];
    const raw = fs.readFileSync(DB_PATH, "utf-8").trim();
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to read DB:", err);
    return [];
  }
}

export function writeDB(data: apiWorkOrderDto[]) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write DB:", err);
  }
}

export function apiResponse(success: boolean, message: string, data: unknown = null, statusCode = 200) {
  return NextResponse.json({ success, message, data, statusCode }, { status: statusCode });
}


export interface apiWorkOrderDto extends WorkOrderDto {

  // allow extra unknown fields
  [key: string]: unknown;
}
/* ---------- Allowed workflow statuses --------- */
export const VALID_STATUSES = ["Open", "In Progress", "Completed", "Closed"] as const;
export type ValidStatus = (typeof VALID_STATUSES)[number];
