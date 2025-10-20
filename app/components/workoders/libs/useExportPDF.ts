"use client";

import { useCallback } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { CertificateSignatory } from "./types";


interface UseExportPDFOptions {
  title?: string;
  logoUrl?: string;
  companyName?: string;
  signatories?: CertificateSignatory[];
}

/**
 * useExportPDF
 * Enhanced hook for exporting any HTML element to PDF,
 * with custom logo, header, and digital signature placeholders.
 */
export const useExportPDF = ({
  title = "CMMS Report",
  logoUrl,
  companyName = "CMMS System",
  signatories = [],
}: UseExportPDFOptions) => {
  const exportToPDF = useCallback(
    async (element: HTMLElement | null) => {
      if (!element) return;

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const margin = 10;

      // --- HEADER SECTION ---
      if (logoUrl) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = logoUrl;
          await new Promise((res) => (img.onload = res));
          pdf.addImage(img, "PNG", margin, 5, 25, 25);
        } catch {
          console.warn("Logo failed to load");
        }
      }

      pdf.setFontSize(16);
      pdf.text(companyName, 40, 15);
      pdf.setFontSize(12);
      pdf.text(title, 40, 23);
      pdf.setFontSize(8);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, 35);

      // --- CAPTURE CONTENT AS IMAGE ---
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const imgProps = pdf.getImageProperties(imgData);
      const contentHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, "PNG", margin, 40, pdfWidth - margin * 2, contentHeight);

      // --- SIGNATURE SECTION ---
      if (signatories.length > 0) {
        pdf.addPage();
        pdf.setFontSize(14);
        pdf.text("Digital Signatures", margin, 20);
        pdf.setDrawColor(180);
        pdf.line(margin, 23, pdfWidth - margin, 23);

        pdf.setFontSize(10);
        let y = 35;
        const blockHeight = 45;

        for (const s of signatories) {
          pdf.setFont("helvetica", "bold");
          pdf.text(`${s.role || "Signatory"}: ${s.name}`, margin, y);
          pdf.setFont("helvetica", "normal");

                // With this conditional:
        if (s.signatureImage) {
        pdf.addImage(s.signatureImage, "PNG", margin, y + 3, 60, 25);
        } else {
        pdf.rect(margin, y + 3, 60, 25);
        pdf.text("Signature", margin + 2, y + 30);
        };

          pdf.text(`Status: ${s.approved ? "✅ Approved" : "⏳ Pending"}`, margin + 70, y + 10);
          if (s.signedAt) pdf.text(`Signed: ${s.signedAt}`, margin + 70, y + 17);

          y += blockHeight;
          if (y > 250) {
            pdf.addPage();
            y = 35;
          }
        }
      }

      // --- SAVE FILE ---
      const safeTitle = title.replace(/\s+/g, "_").replace(/[^\w-]/g, "");
      pdf.save(`${safeTitle}_${Date.now()}.pdf`);
    },
    [title, logoUrl, companyName, signatories]
  );

  return { exportToPDF };
};
