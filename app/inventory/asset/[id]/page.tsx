"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, Printer, Download } from "lucide-react";
import DashboardLayout from "app/components/layouts/DashboardLayout";
import { useAssets } from "app/components/inventory/hooks/useAssets";
import { AssetDto } from "app/components/inventory/libs/types";

import dynamic from 'next/dynamic';
const PrintView = dynamic(() => import('../../../components/common/PrintView'), {
  ssr: false, // THIS IS THE CRITICAL LINE
  loading: () => <p>Loading PDF Viewer...</p>,
});


export default function AssetPrintPage() {
  const { id } = useParams();
  const [downloading, setDownloading] = useState(false);
  const [asset, setAsset] = useState<AssetDto | null>(null); // ✅ properly typed
  const { getAsset, isLoading } = useAssets();

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const data = await getAsset(Number(id));
        setAsset(data);
      } catch (err) {
        console.error("Failed to load asset:", err);
      }
    };

    fetchData();
  }, [id]);

    const handlePrint = () => {window.print();};
  // const handlePrint = () => {
  //       const content = document.getElementById("asset-print-section");
  //   if (!content) return;

  //   const printWindow = window.open("", "_blank", "width=900,height=1000");
  //   if (!printWindow) return;

  //   // Copy styles from current document
  //   const styles = Array.from(document.styleSheets)
  //     .map((sheet) => {
  //       try {
  //         return Array.from(sheet.cssRules)
  //           .map((rule) => rule.cssText)
  //           .join("");
  //       } catch {
  //         return ""; // ignore CORS-restricted styles
  //       }
  //     })
  //     .join("");

  //   printWindow.document.write(`
  //     <html>
  //       <head>
  //         <title>Print Asset</title>
  //         <style>${styles}</style>
  //       </head>
  //       <body>
  //         ${content.innerHTML}
  //       </body>
  //     </html>
  //   `);

  //   printWindow.document.close();
  //   printWindow.focus();

  //   // Wait a bit for styles and images to load before printing
  //   setTimeout(() => {
  //     printWindow.print();
  //     printWindow.close();
  //   }, 500);
  // };
  

  if (isLoading) {
    return (
      <DashboardLayout
        navbarTitle="Asset Print Preview"
        navbarButtonText="Print"
        navbarButtonIcon={<Printer className="w-4 h-4" />}
        navbarButtonClick={handlePrint}
      >
        <div className="flex items-center justify-center min-h-screen text-gray-500">
          <Loader2 className="mr-2 animate-spin" /> Loading Asset...
        </div>
      </DashboardLayout>
    );
  }

  if (!asset) {
    return (
      <DashboardLayout
        navbarTitle="Asset Print Preview"
        navbarButtonText="Print"
        navbarButtonIcon={<Printer className="w-4 h-4" />}
        navbarButtonClick={handlePrint}
      >
        <div className="flex items-center justify-center min-h-screen text-red-600">
          Failed to load Asset.
        </div>
      </DashboardLayout>
    );
  }

  return (
    // <DashboardLayout
    //   navbarTitle="Asset Print Preview"
    //   navbarButtonText="Print"
    //   navbarButtonIcon={<Printer className="w-4 h-4" />}
    //   navbarButtonClick={handlePrint}
    // >
       <main>
      <div className="relative p-6 print:p-0">

        <div id="asset-print-section">
          <PrintView data={asset} />
        </div>
      </div>
      </main>
    // </DashboardLayout>
  );
}
