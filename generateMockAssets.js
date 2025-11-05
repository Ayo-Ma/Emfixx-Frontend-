import fs from "fs";

// Helper: pad numbers with leading zeros (for part numbers, etc.)
const pad = (n) => String(n).padStart(4, "0");

// Generate a single mock asset
const generateMockAsset = (index) => {
  const id = 10000 + index; // e.g., 10001, 10002, 10003, ...

  return {
    id, // numeric ID
    number: `A - ${id}`,
    name: `Equipment ${id}`,
    category: ["Mechanical", "Electrical", "Utility"][index % 3],
    status: ["Active", "Under Maintenance", "Faulty", "Inactive", "Decommissioned"][index % 5],
    facility: ["Main Plant", "Sub Plant", "Warehouse"][index % 3],
    section: ["Section A", "Section B", "Section C"][index % 3],
    location: ["Plant 1", "Plant 2", "Workshop"][index % 3],
    manufacturer: ["Siemens", "ABB", "GE"][index % 3],
    supplier: ["TechWorld", "ElectroHub", "MechParts"][index % 3],
    modelNo: `MDL-${1000 + id}`,
    serial: `SN-${id}${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
    installedBy: ["John Doe", "Jane Smith", "Tech A"][index % 3],
    assignedTo: ["John Doe", "Jane Smith", "Tech A"][index % 3],
    installedDate: new Date(2024, index % 12, (index % 28) + 1).toISOString(),
    purchaseDate: new Date(2023, (index + 6) % 12, (index % 28) + 1).toISOString(),
    lastServiceDate: new Date(2025, (index + 2) % 12, ((index + 10) % 28) + 1).toISOString(),
    nextServiceDate: new Date(2025, (index + 4) % 12, ((index + 15) % 28) + 1).toISOString(),
    maintenanceType: ["Preventive", "Corrective", "Predictive"][index % 3],
    maintenanceFreq: ["Monthly", "Quarterly", "Yearly"][index % 3],
    criticality: ["Low", "Medium", "High"][index % 3],

    // 🔗 Linked Parts (IDs only, zero-padded)
    linkedParts: [
      pad((index % 5) + 1),
      ...(index % 2 === 0 ? [pad((index % 7) + 2)] : []),
    ],
     images: [],
    documents: [
      {
        name: `manual_${id}.pdf`,
        url: `https://example.com/uploads/manual_${id}.pdf`,
        type: "application/pdf",
        size: 102400 + index * 120,
        uploadedAt: new Date(2025, index % 12, (index % 28) + 1).toISOString(),
      },
      {
        name: `inspection_${id}.pdf`,
        url: `https://example.com/uploads/inspection_${id}.pdf`,
        type: "application/pdf",
        size: 51200 + index * 80,
        uploadedAt: new Date(2025, (index + 3) % 12, ((index + 7) % 28) + 1).toISOString(),
      },
    ],

    // ⚙️ Specifications
    specs: [
      { type: "Power Rating", value: `${10 + index} kW` },
      { type: "Voltage", value: "415V" },
      { type: "Speed", value: `${1400 + index * 5} RPM` },
      { type: "Weight", value: `${200 + index * 2} kg` },
    ],

    lastUpdated: new Date().toISOString(),
  };
};

// Generate and save mock data
const assets = Array.from({ length: 100 }, (_, i) => generateMockAsset(i + 1));
fs.writeFileSync("mockAssets.json", JSON.stringify(assets, null, 2));

console.log("✅ mockAssets.json generated successfully!");
