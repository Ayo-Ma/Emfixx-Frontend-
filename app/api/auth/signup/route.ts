import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.resolve(process.cwd(), "app/db");
const FILE_PATH = path.join(DATA_DIR, "new_org.json");

type OrgRecord = {
  id: string;
  createdAt: string;
  OrgName: string;
  Orgaddress: string;
  Orgemail: string;
  username: string;
  Adminemail: string;
  AdminFullName: string;
  Adminphone: string | null;
};

/* =========================
   POST – Create Signup
========================= */
export async function POST(req: Request) {
  try {
    const payload = await req.json();

    if (!payload?.Orgemail || !payload?.OrgName) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    let existingData: OrgRecord[] = [];
    if (fs.existsSync(FILE_PATH)) {
      const fileContent = fs.readFileSync(FILE_PATH, "utf-8");
      existingData = fileContent ? JSON.parse(fileContent) : [];
    }

    const orgExists = existingData.find(
      (org) =>
        org.Orgemail.toLowerCase() === payload.Orgemail.toLowerCase() ||
        org.OrgName.toLowerCase() === payload.OrgName.toLowerCase() ||
        org.Adminemail?.toLowerCase() === payload.Adminemail?.toLowerCase()
    );

    if (orgExists) {
      return NextResponse.json(
        { success: false, message: "Organization already exists" },
        { status: 409 }
      );
    }

    const record: OrgRecord = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...payload,
    };

    existingData.push(record);

    fs.writeFileSync(FILE_PATH, JSON.stringify(existingData, null, 2));

    return NextResponse.json(
      { success: true, data: record },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Org Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save organization" },
      { status: 500 }
    );
  }
}

/* =========================
   GET – Paginated OR KPI
========================= */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const isKPI = searchParams.get("kpi") === "true";

    let data: OrgRecord[] = [];

    if (fs.existsSync(FILE_PATH)) {
      const fileContent = fs.readFileSync(FILE_PATH, "utf-8");
      data = fileContent ? JSON.parse(fileContent) : [];
    }

    /* =========================
       KPI MODE (for KPICard)
    ========================= */
    if (isKPI) {
      const awaitingApproval = data.length; // adjust if you later add approval status

      return NextResponse.json({
        status: awaitingApproval > 0 ? "warning" : "success",
        statusText: "Pending approval",
        mainValue: awaitingApproval,
        trendText: "Organizations awaiting review",
        trendDirection: "up",
      });
    }

    /* =========================
       NORMAL PAGINATED MODE
    ========================= */
    const page = Math.max(Number(searchParams.get("page")) || 1, 1);
    const limit = Math.max(Number(searchParams.get("limit")) || 10, 1);

    // Sort newest first
    data.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    const total = data.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return NextResponse.json({
      success: true,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
      data: data.slice(startIndex, endIndex),
    });
  } catch (error) {
    console.error("Fetch Org Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch organizations" },
      { status: 500 }
    );
  }
}