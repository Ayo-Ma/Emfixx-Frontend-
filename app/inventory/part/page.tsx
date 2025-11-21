// app/print-preview/page.tsx
"use client"

import dynamic from 'next/dynamic';
const PdfPrintPreview = dynamic(() => import('../../components/common/PDFPrintPreview'), {
  ssr: false, // THIS IS THE CRITICAL LINE
  loading: () => <p>Loading PDF Viewer...</p>,
});

// import PdfPrintPreview from '../../components/common/PDFPrintPreview'; // Adjust path as necessary

// Define the data for the PDF you want to preview
// NOTE: For real applications, this PDF URL would typically come from an API endpoint,
// props passed to the page, or a state management solution.
const DEMO_PDF_URL = '/uploads/Jerry Akpomudje PSV Technician.pdf';

/**
 * Main page component for the PDF Print Preview feature.
 */
export default function PrintPreviewPage() {
  return (
    <main>
      <PdfPrintPreview
  files={[
    { pdfUrl: "/uploads/Jerry Akpomudje PSV Technician.pdf", fileName: "Maintenance Report A" },
    ]}
    />

    </main>
  );
}