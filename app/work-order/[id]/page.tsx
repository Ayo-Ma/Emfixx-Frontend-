// // "use client";
// // import React from "react";
// // import { useRouter, useParams } from "next/navigation";
// // import { useWorkOrders } from "@/app/components/workorders/hooks/useWorkOrders";
// // import { WorkOrderDetailsView } from "@/app/components/workorders/WorkOrderDetailsView";

// // export default function WorkOrderDetailsPage() {
// //   const router = useRouter();
// //   const { id } = useParams();
// //   const { workOrders } = useWorkOrders();

// //   const workOrder = workOrders.find((w) => w.id === id);

// //   if (!workOrder)
// //     return <p className="p-4 text-gray-600">Work Order not found.</p>;

// //   return (
// //     <WorkOrderDetailsView
// //       workOrder={workOrder}
// //       onBack={() => router.push("/workorders")}
// //       onPrint={() => window.print()}
// //     />
// //   );
// // }

// // import { useRef } from "react";
// // import { useExportPDF } from "@/app/components/workorders/lib/useExportPDF";
// // import { WorkOrderDetailsView } from "@/app/components/workorders/WorkOrderDetailsView";

// // export default function WorkOrderDetailsPage({ workOrder }) {
// //   const ref = useRef<HTMLDivElement>(null);
// //   const { exportToPDF } = useExportPDF({
// //     title: `Work Order Report - ${workOrder.id}`,
// //     companyName: "NBC Maintenance",
// //     logoUrl: "/assets/logo.png",
// //   });

// //   return (
// //     <div className="p-6">
// //       <div className="flex items-center justify-between mb-4">
// //         <h1 className="text-xl font-semibold">Work Order Report</h1>
// //         <button
// //           onClick={() => exportToPDF(ref.current)}
// //           className="px-4 py-2 text-white bg-blue-700 rounded"
// //         >
// //           Export PDF
// //         </button>
// //       </div>

// //       <div ref={ref}>
// //         <WorkOrderDetailsView workOrder={workOrder} />
// //       </div>
// //     </div>
// //   );
// // }

// // "use client";
// // import { WorkOrderDto } from "app/components/workoders/libs/types";
// // import { useExportPDF } from "app/components/workoders/libs/useExportPDF";
// // import { WorkOrderDetailsView } from "app/components/workoders/WorkOrderDetailsView";
// // import React, { useRef } from "react";

// // export const WorkOrderDetailsWithPDF: React.FC<{ workOrder: WorkOrderDto }> = ({ workOrder }) => {
// //   const ref = useRef<HTMLDivElement>(null);

// //   const { exportToPDF } = useExportPDF({
// //     title: `Work Order Report - ${workOrder.id}`,
// //     companyName: "NBC Maintenance",
// //     logoUrl: "/assets/logo.png",
// //     signatories: workOrder.certificateSignatory, // ← auto use from WorkOrderDto
// //   });

// //   return (
// //     <div className="p-6">
// //       <div className="flex justify-between mb-4 print:hidden">
// //         <h2 className="text-lg font-semibold">Work Order Details</h2>
// //         <button
// //           onClick={() => exportToPDF(ref.current)}
// //           className="px-4 py-2 text-white bg-blue-700 rounded hover:bg-blue-800"
// //         >
// //           Export as PDF
// //         </button>
// //       </div>

// //       <div ref={ref}>
// //         <WorkOrderDetailsView workOrder={workOrder} />
// //       </div>
// //     </div>
// //   );
// // };

// "use client";

// import React, { useState } from "react";
// import { WorkOrderDto } from "@/app/components/workorders/types";
// import { ApprovalWorkflow } from "@/app/components/workorders/ApprovalWorkflow";
// import { useExportPDF } from "@/app/components/workorders/lib/useExportPDF";
// import { Button } from "@/components/ui/button";

// export const WorkOrderApprovalSection: React.FC<{ workOrder: WorkOrderDto }> = ({
//   workOrder,
// }) => {
//   const [signatories, setSignatories] = useState(workOrder.certificateSignatory);

//   const { exportToPDF } = useExportPDF({
//     title: `Work Order ${workOrder.id}`,
//     logoUrl: "/assets/logo.png",
//     companyName: "NBC Maintenance",
//     signatories,
//   });

//   return (
//     <div className="pt-4 mt-8 border-t">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-xl font-semibold">Work Order Approvals</h2>
//         <Button onClick={() => exportToPDF(document.body)}>Export as PDF</Button>
//       </div>

//       <ApprovalWorkflow
//         signatories={signatories}
//         onUpdate={(updated) => setSignatories(updated)}
//       />
//     </div>
//   );
// };


// // "use client";
// // import React, { useState } from "react";
// // import { WorkOrderDto, CertificateSignatory } from "@/app/components/workorders/types";
// // import { SignatureModal } from "@/app/components/workorders/SignatureModal";
// // import { Button } from "@/components/ui/button";

// // export const WorkOrderSignaturesSection: React.FC<{ workOrder: WorkOrderDto }> = ({ workOrder }) => {
// //   const [signatories, setSignatories] = useState(workOrder.certificateSignatory);
// //   const [selectedSigner, setSelectedSigner] = useState<CertificateSignatory | null>(null);
// //   const [modalOpen, setModalOpen] = useState(false);

// //   const handleSign = (s: CertificateSignatory) => {
// //     setSelectedSigner(s);
// //     setModalOpen(true);
// //   };

// //   const handleSave = (updated: CertificateSignatory) => {
// //     const updatedList = signatories.map((s) =>
// //       s.id === updated.id ? updated : s
// //     );
// //     setSignatories(updatedList);
// //   };

// //   return (
// //     <div className="mt-6">
// //       <h3 className="mb-2 text-lg font-semibold">Digital Signatures</h3>
// //       <div className="grid gap-3 sm:grid-cols-2">
// //         {signatories.map((s) => (
// //           <div
// //             key={s.id}
// //             className="flex flex-col items-center p-3 border border-gray-200 rounded-md bg-gray-50"
// //           >
// //             <p className="font-medium">{s.role}</p>
// //             <p className="mb-2 text-sm text-gray-500">{s.name}</p>

// //             {s.signatureImage ? (
// //               <img
// //                 src={s.signatureImage}
// //                 alt={`${s.name} signature`}
// //                 className="object-contain w-40 h-20 border rounded-md"
// //               />
// //             ) : (
// //               <div className="flex items-center justify-center w-40 h-20 text-gray-400 border rounded-md">
// //                 No signature
// //               </div>
// //             )}

// //             {!s.signatureImage && (
// //               <Button
// //                 size="sm"
// //                 className="mt-2"
// //                 onClick={() => handleSign(s)}
// //               >
// //                 Sign
// //               </Button>
// //             )}
// //           </div>
// //         ))}
// //       </div>

// //       <SignatureModal
// //         isOpen={modalOpen}
// //         onClose={() => setModalOpen(false)}
// //         signatory={selectedSigner}
// //         onSave={handleSave}
// //       />
// //     </div>
// //   );
// // };

"use client";

import React from "react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { PlusIcon } from "lucide-react";
import DashboardLayout from "app/components/layouts/DashboardLayout";

const AuditHistoryPage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Audit record creation not yet implemented" });
  };

  return (
    <DashboardLayout
      navbarTitle="Audit & History"
      navbarButtonText="Add Audit Record"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full h-full gap-4 py-2">
        {/* ✅ Add Audit & History logs or tables here later */}
      </div>
    </DashboardLayout>
  );
};

export default AuditHistoryPage;
