"use client";

import React, { useState, useCallback, useRef } from "react";
import Image from "next/image";
import { Printer } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { AssetDto } from "../inventory/libs/types";

// ✅ Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `/pdfjs/pdf.worker.js`;

interface PrintViewProps {
  data?: AssetDto | null;
}

export default function PrintView({ data }: PrintViewProps) {
  const [pageCounts, setPageCounts] = useState<Record<number, number>>({});
  const [errors, setErrors] = useState<Record<number, string | null>>({});
  const printRef = useRef<HTMLDivElement>(null);

  const handleDocumentLoadSuccess = useCallback(
    (index: number, { numPages }: { numPages: number }) => {
      setPageCounts((prev) => ({ ...prev, [index]: numPages }));
      setErrors((prev) => ({ ...prev, [index]: null }));
    },
    []
  );

  const handleDocumentLoadError = useCallback((index: number, error: Error) => {
    console.error(`Error loading PDF ${index}:`, error);
    setErrors((prev) => ({ ...prev, [index]: error.message }));
    setPageCounts((prev) => ({ ...prev, [index]: 0 }));
  }, []);

  const handlePrint = () => {
    // if (!printRef.current) return;
    window.print();
  };

  if (!data) {
    return (
      <div className="p-6 text-center text-gray-500">
        No asset data available.
      </div>
    );
  }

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
    <div className="flex flex-col items-center w-full min-h-screen p-6 space-y-8 bg-gray-50">
     
      {/* Header (hidden on print) */}
      <div className="flex flex-col items-center justify-between max-w-6xl p-4 bg-white shadow-md w-fit sm:flex-row rounded-xl">
        <h1 className="text-xl font-semibold text-gray-800">
          Print Asset Record
        </h1>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 text-white transition bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          <Printer size={18} />
          <span>Print</span>
        </button>
      </div>

      {/* ✅ Printable section only */}
      <div
        id="printable-section"
        ref={printRef}
        className="p-4 bg-white .preview-page shadow-md rounded-xl"
      >
        {/* Title */}
        <div className="mb-4 text-center">
          <h1 className="text-3xl font-bold">{name || "Unnamed Asset"}</h1>
          {lastUpdated && (
            <p className="mt-2 text-sm text-gray-600">
              Last Updated: {new Date(lastUpdated).toLocaleString()}
            </p>
          )}
        </div>

        {/* Images */}
        {images.length > 0 && (
          <div className="flex justify-center gap-4 mb-6">
            {images.map((img, i) => (
              <div key={i} className="flex-shrink-0 border rounded">
                <Image
                  src={img.url}
                  alt={img.name}
                  width={300}
                  height={200}
                  className="object-contain h-56 w-65"
                />
              </div>
            ))}
          </div>
        )}

        {/* Asset Details */}
        <h4 className="mt-6 mb-2 text-lg font-semibold border-b border-gray-300">
          Asset Details
        </h4>
        <div className="grid grid-cols-1 gap-4 preview-grid md:grid-cols-2">
          {infoRows.map(([key, value]) => (
            <div
              key={key}
              className="flex justify-between p-2 border rounded bg-gray-50"
            >
              <span className="font-bold text-gray-900">{key}</span>
              <span className="text-gray-900">{String(value)}</span>
            </div>
          ))}
        </div>

        {/* Specifications */}
        {specs.length > 0 && (
          <>
            <h4 className="mt-8 mb-2 text-lg font-semibold border-b border-gray-300">
              Specifications
            </h4>
            <div className="grid grid-cols-1 gap-4 preview-grid md:grid-cols-2">
              {specs.map((s) => (
                <div
                  key={s.id}
                  className="flex justify-between p-2 border rounded bg-gray-50"
                >
                  <span className="font-bold">{s.type}</span>
                  <span>
                    {s.value} {s.unit}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Parts */}
        {parts.length > 0 && (
          <>
            <h4 className="mt-8 mb-2 text-lg font-semibold border-b border-gray-300">
              Parts
            </h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {parts.map((p, idx) => (
                <div
                  key={idx}
                  className="flex justify-between p-2 border rounded bg-gray-50"
                >
                  <span>{p.name}</span>
                  <span>{p.number}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Documents */}
        {documents.length > 0 && (
          <>
            <h4 className="mt-8 mb-2 text-lg font-semibold border-b border-gray-300">
              Documents
            </h4>
            {documents.map((doc, fileIndex) => (
              <div key={fileIndex} className="mt-4">
                {/* <p className="mb-2 text-base font-medium text-center text-gray-700">
                  {doc.name}
                </p> */}
                <Document
                  file={doc.url}
                  onLoadSuccess={(data) =>
                    handleDocumentLoadSuccess(fileIndex, data)
                  }
                  onLoadError={(error) =>
                    handleDocumentLoadError(fileIndex, error)
                  }
                  className="flex flex-col items-center w-full"
                >
                  {errors[fileIndex] && (
                    <p className="text-center text-red-600">
                      Failed to load PDF: {errors[fileIndex]}
                    </p>
                  )}

                  {Array.from(
                    new Array(pageCounts[fileIndex] ?? 0),
                    (_, index) => (
                      <div
                        key={`page_${fileIndex}_${index + 1}`}
                        className="flex justify-center w-full max-w-full mb-0 overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm"
                      >
                        <Page
                          pageNumber={index + 1}
                          renderAnnotationLayer={false}
                          renderTextLayer={false}
                          width={800}
                        />
                      </div>
                    )
                  )}
                </Document>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
