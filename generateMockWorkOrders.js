import fs from "fs";

// -------------------------------------------------------------
// Load real data from mockAssets.json and mockParts.json
// -------------------------------------------------------------
const assetsDB = JSON.parse(fs.readFileSync("mockAssets.json", "utf8"));
const partsDB = JSON.parse(fs.readFileSync("mockParts.json", "utf8"));

// -------------------------------------------------------------
// Helpers
// -------------------------------------------------------------
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

const date = (year) => {
  const m = Math.floor(Math.random() * 12);
  const d = Math.floor(Math.random() * 28) + 1;
  return new Date(year, m, d).toISOString();
};

// -------------------------------------------------------------
// Convert asset → AssetRef
// -------------------------------------------------------------
const toAssetRef = (asset) => ({
  id: asset.id,
  name: asset.name,
  number: asset.number,
  location: asset.location,
  facility: asset.facility,
  section: asset.section,
  status: asset.status,
});

// -------------------------------------------------------------
// Convert part → PartRef
// -------------------------------------------------------------
const toPartRef = (p) => ({
  id: p.id,
  name: p.name,
  location: p.location,
  facility: p.facility,
  section: p.section,
  shelfNumber: p.shelfNumber ?? `SH-${Math.floor(Math.random() * 200)}`,
  qty: Math.floor(Math.random() * 5) + 1,
  uom: p.uom ?? "pcs",
});

// -------------------------------------------------------------
// Certificate Signatories
// -------------------------------------------------------------
const generateSignatory = (priority) => ({
  id: Math.floor(Math.random() * 900000) + 100000,
  name: rand(["Maintenance Manager", "HSE Lead", "Operations Supervisor"]),
  role: rand(["Maintenance", "HSE", "Operations"]),
  priority,
  approved: Math.random() > 0.6,
  signedAt: Math.random() > 0.5 ? date(2025) : "",
  signatureImage: "",
});

// -------------------------------------------------------------
// Generate Work Order
// -------------------------------------------------------------
const generateMockWorkOrder = (index) => {
  const id = 50000 + index;

  // Linked Assets (1–4 per work order)
  const assets = Array.from(
    { length: Math.floor(Math.random() * 4) + 1 },
    () => toAssetRef(rand(assetsDB))
  );

  // Parts (0–3 per work order)
  const parts = Array.from(
    { length: Math.floor(Math.random() * 3) },
    () => toPartRef(rand(partsDB))
  );

  // Certificate signatories (0–2)
  const certificateSignatory = Array.from(
    { length: Math.floor(Math.random() * 3) },
    (_, i) => generateSignatory(i + 1)
  );

  return {
    id,

    // Basic Info
    title: `Work Order ${id}`,
    type: rand(["Corrective", "Preventive", "Breakdown", "Safety", "Inspection"]),
    category: rand(["Electrical", "Mechanical", "Instrumentation", "Civil"]),
    priority: rand(["Low", "Medium", "High", "Emergency"]),
    status: rand(["Open", "In Progress", "Completed", "Closed"]),

    // Request Info
    requestedBy: rand(["John Doe", "Jane Smith", "Operator A", "Supervisor B"]),
    requestedDate: date(2025),

    // Location
    location: rand(["Lagos", "River", "Awka Ibom"]),
    facility: rand(["Erha", "TTC", "Inim"]),
    section: rand(["Production", "Maintenance", "Utilities"]),

    // Assets
    assets,

    // Job Details
    description: `Detailed description for work order ${id}.`,
    checklist: ["Inspect equipment", "Verify condition", "Document findings"],
    permits: rand([
      [],
      ["Hot Work"],
      ["Confined Space"],
      ["Electrical Isolation"],
      ["Hot Work", "Confined Space"],
    ]),
    images:[],
    documents:[],

    // Approvals
    approvalPersonnel: rand([
      [],
      ["Supervisor A"],
      ["Maintenance Manager"],
      ["Supervisor A", "HSE"],
    ]),

    // Planning & Scheduling
    startDate: date(2025),
    endDate: date(2025),
    duration: `${Math.floor(Math.random() * 8) + 1} hours`,
    plannedDowntime: Math.random() > 0.7,
    downtimeDuration: `${Math.floor(Math.random() * 4)} hours`,

    // Personnel
    assignedPersonnel: rand([
      ["Tech A"],
      ["Tech A", "Tech B"],
      ["Tech B"],
      ["Tech A", "Tech B", "Tech C"],
    ]),
    supervisor: rand(["Supervisor A", "Supervisor B"]),
    externalContractor: rand(["", "", "External Contractor Ltd"]),

    // Materials & Inventory
    consumableTools: rand(["Grease", "Calibration Kit", "Wrench Set", ""]),
    parts,

    // Closure Requirements
    completionNoteReq: Math.random() > 0.5,
    actualLabourHourReq: Math.random() > 0.5,
    supervisorApprovalReq: Math.random() > 0.5,

    // Completion
    completionDate: rand([date(2025), ""]),

    // Certificates
    certificateReq: certificateSignatory.length > 0,
    certificateSignatory,
  };
};

// -------------------------------------------------------------
// Generate and save 100 work orders
// -------------------------------------------------------------
const workOrders = Array.from({ length: 100 }, (_, i) =>
  generateMockWorkOrder(i + 1)
);

fs.writeFileSync("mockWorkOrders.json", JSON.stringify(workOrders, null, 2));
console.log("✅ mockWorkOrders.json generated successfully with REAL assets, REAL parts, images & documents!");
