"use client";

import React from "react";
import Image from "next/image";
import { AssetDto } from "../inventory/libs/types";

interface AssetPrintViewProps {
  data: AssetDto;
}

export default function AssetPrintView({ data }: AssetPrintViewProps) {
  if (!data) return null;

  const {
    name,
    number,
    category,
    status,
    facility,
    section,
    location,
    manufacturer,
    supplier,
    modelNo,
    serial,
    purchaseDate,
    installedDate,
    lastServiceDate,
    nextServiceDate,
    assignedTo,
    installedBy,
    maintenanceType,
    maintenanceFreq,
    criticality,
    images = [],
    documents = [],
    specs = [],
    parts = [],
    lastUpdated,
    ...extraFields
  } = data;

  const infoRows = Object.entries({
    Name: name,
    Number: number,
    Category: category,
    Status: status,
    Facility: facility,
    Section: section,
    Location: location,
    Manufacturer: manufacturer,
    Supplier: supplier,
    ModelNo: modelNo,
    Serial: serial,
    PurchaseDate: purchaseDate,
    InstalledDate: installedDate,
    LastServiceDate: lastServiceDate,
    NextServiceDate: nextServiceDate,
    AssignedTo: assignedTo,
    InstalledBy: installedBy,
    MaintenanceType: maintenanceType,
    MaintenanceFreq: maintenanceFreq,
    Criticality: criticality,
    ...extraFields,
  }).filter(([, value]) => value !== undefined && value !== null);

  return (
    <div className="max-w-6xl p-6 mx-auto bg-white rounded-lg shadow print:shadow-none print:p-0 print:bg-transparent">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold">Asset Information</h1>
        {lastUpdated && (
          <p className="text-sm text-gray-500">
            Last Updated: {new Date(lastUpdated).toLocaleString()}
          </p>
        )}
      </div>

      <table className="w-full mb-8 text-sm border border-gray-300">
        <tbody>
          {infoRows.map(([key, value]) => (
            <tr key={key} className="odd:bg-gray-50 even:bg-white">
              <td className="w-1/4 p-2 font-medium border">{key}</td>
              <td className="p-2 border">{String(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {images.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">Images</h2>
          <div className="grid grid-cols-3 gap-4">
            {images.map((img, i) => (
              <div key={i} className="p-2 border rounded">
                <Image
                  src={img.url}
                  alt={img.name}
                  width={400}
                  height={300}
                  className="object-cover w-full h-40 rounded"
                />
                <p className="mt-1 text-xs text-center">{img.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">Documents</h2>
          <div className="flex flex-col gap-4">
            {documents.map((doc, i) => (
              <div key={i} className="p-2 border rounded">
                <p className="mb-1 text-sm font-medium">{doc.name}</p>
                <object
                  data={doc.url}
                  type="application/pdf"
                  width="100%"
                  height="500px"
                >
                  <p>
                    Unable to display PDF. <a href={doc.url}>Download</a>
                  </p>
                </object>
              </div>
            ))}
          </div>
        </div>
      )}

      {specs.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">Specifications</h2>
          <table className="w-full text-sm border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left border">Type</th>
                <th className="p-2 text-left border">Value</th>
                <th className="p-2 text-left border">Unit</th>
              </tr>
            </thead>
            <tbody>
              {specs.map((s) => (
                <tr key={s.id}>
                  <td className="p-2 border">{s.type}</td>
                  <td className="p-2 border">{s.value}</td>
                  <td className="p-2 border">{s.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {parts.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">Parts</h2>
          <table className="w-full text-sm border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left border">Name</th>
                <th className="p-2 text-left border">Number</th>
              </tr>
            </thead>
            <tbody>
              {parts.map((p, idx) => (
                <tr key={idx}>
                  <td className="p-2 border">{p.name}</td>
                  <td className="p-2 border">{p.number}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
