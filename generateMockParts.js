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
    index % 5 === 0
      ? "Out of Stock"
      : index % 5 === 1
      ? "Low Stock"
      : index % 5 === 2
      ? "In Stock"
      : index % 5 === 3
      ? "Reserved"
      : "Defective",

    facility: ["Main Plant", "Remote Site", "Workshop"][index % 3],
    section: ["Production", "Maintenance", "Utilities"][index % 3],
    shelfNumber: `S-${(index % 10) + 1}`,
    location: ["Ubit", "Inim", "Erha"][index % 3],
    manufacturer: ["SKF", "ABB", "Festo", "Siemens"][index % 4],
    supplier: ["SKF", "ABB", "Festo"][index % 3],
    modelNo: `MD-${1000 + index}`,
    serial: `SN-${2000 + index}`,
    purchaseDate: new Date(2023, index % 12, (index % 28) + 1).toISOString(),
    installedDate: new Date(2024, index % 12, (index % 28) + 1).toISOString(),
    installedBy: ["Vendor A", "Vendor B", "John Doe"][index % 3],
    stockQty: index % 3 === 0 ? 0 : index % 2 === 0 ? 8 : 25,
    reorderLevel: 10,
    unit: "pcs",
    cost: 250 + index * 10,
    currency: ["USD", "EUR", "NGN"][index % 3],

    // ✅ linkedAssets use same zero-padded format
    linkedAssets: [ ],
    images: [],

    // ✅ documents structured to match FileUpload output
    documents: [ ],

    specs: [  ],

    lastUpdated: new Date().toISOString(),
  };
};

// Generate and save mock data
const parts = Array.from({ length: 100 }, (_, i) => generateMockPart(i + 1));
fs.writeFileSync("mockParts.json", JSON.stringify(parts, null, 2));

console.log("✅ mockParts.json generated successfully!");
