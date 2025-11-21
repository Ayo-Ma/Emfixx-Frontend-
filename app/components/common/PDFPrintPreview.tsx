"use client";

import { useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Printer } from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = `/pdfjs/pdf.worker.js`;

interface PdfFile {
  pdfUrl: string | ArrayBuffer | { url: string };
  fileName: string;
}

interface PdfPrintPreviewProps {
  files: PdfFile[];
}

export default function PdfPrintPreview({ files }: PdfPrintPreviewProps) {
  const [pageCounts, setPageCounts] = useState<Record<number, number>>({});
  const [errors, setErrors] = useState<Record<number, string | null>>({});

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

  const handlePrint = () => window.print();

  const totalPages = Object.values(pageCounts).reduce((a, b) => a + (b || 0), 0);

  return (
    <div className="flex flex-col items-center min-h-screen p-6 space-y-6 bg-gray-50 print:bg-white">
      {/* Header */}
      <div className="flex flex-col items-center justify-between w-full max-w-6xl p-4 bg-white shadow-md sm:flex-row rounded-xl print:hidden">
        <h1 className="text-xl font-semibold text-gray-800">
          Print Preview ({files.length} PDFs)
        </h1>
        <button
          onClick={handlePrint}
          disabled={totalPages === 0}
          className="flex items-center gap-2 px-4 py-2 text-white transition bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          <Printer size={18} />
          <span>Print All ({totalPages} Pages)</span>
        </button>
      </div>

      {/* PDF Viewer */}
      <div className="flex flex-col items-center max-w-6xl p-4 space-y-10 bg-white shadow-md w-fit rounded-xl print:shadow-none print:p-0 print:space-y-0">
        {files.map((file, fileIndex) => (
            
          <div
            key={`pdf_${fileIndex}`}
            className="flex flex-col items-center w-fit"
          >
            {/* Label after each PDF
            <div className="w-full pt-2 mt-4 mb-10 text-center text-gray-700 border-t border-gray-300 print:break-after-page">
              <p className="text-lg font-medium">
                <span className="font-semibold">{file.fileName}</span>
              </p>
            </div> */}

            <Document
              file={file.pdfUrl}
              onLoadSuccess={(data) =>
                handleDocumentLoadSuccess(fileIndex, data)
              }
              onLoadError={(error) => handleDocumentLoadError(fileIndex, error)}
              className="flex flex-col items-center w-fit"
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
                    className="flex justify-center max-w-full mb-0 overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm w-fit preview-page print:mb-0 print:shadow-none print:border-none"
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
      </div>
    </div>
  );
}
