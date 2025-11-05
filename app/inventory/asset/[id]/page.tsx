"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, Printer, Download } from "lucide-react";
import dynamic from "next/dynamic";
import DashboardLayout from "app/components/layouts/DashboardLayout";
import { useAssets } from "app/components/inventory/hooks/useAssets";
import { AssetDto } from "app/components/inventory/libs/types";


const PrintView = dynamic(() => import("../../../components/common/PrintView"), {
  ssr: false,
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
        const data = await getAsset(id as string);
        setAsset(data);
      } catch (err) {
        console.error("Failed to load asset:", err);
      }
    };

    fetchData();
  }, [id, getAsset]);

  const handlePrint = () => window.print();

  const handleDownloadPDF = async () => {
    if (!asset) return;

    setDownloading(true);
    const html2pdf = (await import("html2pdf.js")).default;
    const element = document.getElementById("asset-print-section");
    if (!element) return;

    const opt = {
      margin: 0.3,
      filename: `${asset?.name || "Asset"}_${id}.pdf`,
      image: { type: "jpeg" as "jpeg", quality: 0.98 }, // ✅ literal type fix
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" as const },
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .finally(() => setDownloading(false));
  };

  if (isLoading) {
    return (
      <DashboardLayout
        navbarTitle="Asset Print Preview"
        navbarButtonText="Print"
        navbarButtonIcon={<Printer className="w-4 h-4" />}
        navbarButtonClick={handlePrint}
      >
        <div className="flex items-center justify-center min-h-screen text-gray-500">
          <Loader2 className="animate-spin mr-2" /> Loading Asset...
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
    <DashboardLayout
      navbarTitle="Asset Print Preview"
      navbarButtonText="Print"
      navbarButtonIcon={<Printer className="w-4 h-4" />}
      navbarButtonClick={handlePrint}
    >
      <div className="p-6 print:p-0 relative">
        <div className="flex gap-3 justify-end mb-4 print:hidden">
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow text-sm ${
              downloading
                ? "bg-gray-400 cursor-not-allowed text-white"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            <Download size={16} />
            {downloading ? "Downloading..." : "Download PDF"}
          </button>
        </div>

        <div id="asset-print-section">
          <PrintView data={asset} />
        </div>
      </div>
    </DashboardLayout>
  );
}
