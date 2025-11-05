import fs from "fs";

// Helper to pad numbers (e.g., 1 -> "0001")
const pad = (n) => n.toString().padStart(4, "0");

const generateMockPart = (index) => {
  const id = 10000 + index; // ✅ Numeric ID starting from 10001

  return {
    id, // ✅ Number ID e.g. 10001
    number: `PN-${pad(index)}`,
    name: ["Bearing", "Bolt", "Seal", "Filter"][index % 4],
    category: ["Mechanical", "Electrical", "Hydraulic"][index % 3],
    status:
      index % 3 === 0
        ? "Out of Stock"
        : index % 2 === 0
        ? "Low Stock"
        : "Available",
    facility: ["Main Plant", "Remote Site", "Workshop"][index % 3],
    section: ["Production", "Maintenance", "Utilities"][index % 3],
    shelfNumber: `S-${(index % 10) + 1}`,
    location: ["Store A", "Store B", "Warehouse"][index % 3],
    manufacturer: ["SKF", "ABB", "Festo", "Siemens"][index % 4],
    supplier: ["SKF", "ABB", "Festo"][index % 3],
    modelNo: `MD-${1000 + index}`,
    serial: `SN-${2000 + index}`,
    purchaseDate: new Date(2023, index % 12, (index % 28) + 1).toISOString(),
    installedDate: new Date(2024, index % 12, (index % 28) + 1).toISOString(),
    stockQty: index % 3 === 0 ? 0 : index % 2 === 0 ? 8 : 25,
    reorderLevel: 10,
    unit: "pcs",
    cost: 250 + index * 10,
    currency: ["USD", "EUR", "NGN"][index % 3],

    // ✅ linkedAssets use same zero-padded format
    linkedAssets: [
      pad((index % 5) + 1),
      ...(index % 2 === 0 ? [pad((index % 7) + 2)] : []),
    ],

    // ✅ documents structured to match FileUpload output
    documents: [
      {
        name: `manual_${id}.pdf`,
        url: `https://example.com/uploads/manual_${id}.pdf`,
        type: "application/pdf",
        size: 102400 + index * 100,
        uploadedAt: new Date(2025, index % 12, (index % 28) + 1).toISOString(),
      },
      {
        name: `warranty_${id}.pdf`,
        url: `https://example.com/uploads/warranty_${id}.pdf`,
        type: "application/pdf",
        size: 51200 + index * 80,
        uploadedAt: new Date(
          2025,
          (index + 1) % 12,
          ((index + 5) % 28) + 1
        ).toISOString(),
      },
    ],

    specs: [
      { type: "Diameter", value: `${20 + index}`, unit: "mm" },
      {
        type: "Material",
        value: ["Steel", "Aluminum", "Rubber"][index % 3],
        unit: "pcs",
      },
    ],

    lastUpdated: new Date().toISOString(),
  };
};

// Generate and save mock data
const parts = Array.from({ length: 100 }, (_, i) => generateMockPart(i + 1));
fs.writeFileSync("mockParts.json", JSON.stringify(parts, null, 2));

console.log("✅ mockParts.json generated successfully!");
