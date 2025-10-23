// // "use client";

// // import React, { use, useState } from "react";
// // import { CertificateSignatory } from "@/app/components/workorders/types";
// // import { SignatureModal } from "@/app/components/workorders/SignatureModal";
// // import { Button } from "@/components/ui/button";
// // import { CheckCircle, Lock, Clock } from "lucide-react";
// // import { apiClient } from "./libs/apiClient";
// // import { useToast } from "../lib/ToastProvider";





// // interface ApprovalWorkflowProps {
// //   signatories: CertificateSignatory[];
// //   onUpdate: (updated: CertificateSignatory[]) => void;
// // }

// // export const ApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({
// //   signatories,
// //   onUpdate,
// // }) => {
// //     const { push } = useToast();
// //     const workOrderId = use(  async () => {
// //     // Fetch work order ID from context or props as needed
// //     // Placeholder implementation:
// //     return "work-order-id-placeholder";
// //   });

// //     const refetch = use( async () => {
// //     try {
// //       const workOrder = await apiClient.getWorkOrderById(workOrderId);
// //       onUpdate(workOrder.certificateSignatory);
// //     } catch (err) {
// //       push?.({ type: "error", message: `Refetch failed: ${(err as Error).message}` });
// //     }
// //   });
  
// //   const [modalOpen, setModalOpen] = useState(false);
// //   const [selectedSigner, setSelectedSigner] = useState<CertificateSignatory | null>(null);

// //   const handleSign = (signer: CertificateSignatory) => {
// //     setSelectedSigner(signer);
// //     setModalOpen(true);
// //   };

// // //   const handleSave = (updated: CertificateSignatory) => {
// // //     const updatedList = signatories.map((s) =>
// // //       s.id === updated.id ? updated : s
// // //     );
// // //     onUpdate(updatedList);
// // //     setModalOpen(false);
// // //   };
// //   const handleSave = async (updatedSignatory: CertificateSignatory) => {
// //   // optimistic UI update
// //   const next = signatories.map((s) => (s.id === updatedSignatory.id ? updatedSignatory : s));
// //   onUpdate(next);

// //   // persist to API
// //   try {
// //     // Option A: send whole list
// //     await apiClient.updateWorkOrderSignatories(workOrderId, next);

// //     // Option B: send single signatory (depending on endpoint implemented)
// //     // await apiClient.uploadSignatureImage(workOrderId, updatedSignatory.id, updatedSignatory.signatureImage);

// //     // success: optionally show toast
// //     push?.({ type: "success", message: `${updatedSignatory.name} signed` });
// //   } catch (err) {
// //     push?.({ type: "error", message: `Save failed: ${(err as Error).message}` });
// //     // rollback (optional) - reload from server or revert UI
// //     refetch();
// //   }
// // };


// //   const getStatusColor = (s: CertificateSignatory) => {
// //     if (s.approved) return "text-green-600 border-green-500";
// //     if (!s.approved && isLocked(s)) return "text-gray-400 border-gray-300";
// //     return "text-yellow-600 border-yellow-500";
// //   };

// //   const isLocked = (signer: CertificateSignatory) => {
// //     const prev = signatories.find((s) => s.priority === (signer.priority ?? 0) - 1);
// //     return prev ? !prev.approved : false;
// //   };

// //   return (
// //     <div className="mt-8">
// //       <h3 className="text-lg font-semibold mb-3">Approval Workflow</h3>

// //       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
// //         {signatories
// //           .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))
// //           .map((s) => (
// //             <div
// //               key={s.id}
// //               className={`border rounded-lg p-4 shadow-sm flex flex-col items-center text-center transition-all ${getStatusColor(
// //                 s
// //               )}`}
// //             >
// //               <p className="font-semibold text-base">{s.role || "Signatory"}</p>
// //               <p className="text-sm mb-2 text-gray-600">{s.name}</p>

// //               {s.signatureImage ? (
// //                 <img
// //                   src={s.signatureImage}
// //                   alt="signature"
// //                   className="w-40 h-20 object-contain border border-gray-300 rounded-md mb-2"
// //                 />
// //               ) : (
// //                 <div className="w-40 h-20 border border-dashed border-gray-300 flex items-center justify-center text-gray-400 mb-2">
// //                   No Signature
// //                 </div>
// //               )}

// //               {s.approved ? (
// //                 <div className="flex items-center gap-1 text-green-600 text-sm">
// //                   <CheckCircle className="w-4 h-4" /> Approved
// //                 </div>
// //               ) : isLocked(s) ? (
// //                 <div className="flex items-center gap-1 text-gray-400 text-sm">
// //                   <Lock className="w-4 h-4" /> Locked
// //                 </div>
// //               ) : (
// //                 <div className="flex items-center gap-1 text-yellow-600 text-sm">
// //                   <Clock className="w-4 h-4" /> Pending
// //                 </div>
// //               )}

// //               {!s.approved && !isLocked(s) && (
// //                 <Button
// //                   size="sm"
// //                   className="mt-3 bg-blue-700 hover:bg-blue-800 text-white"
// //                   onClick={() => handleSign(s)}
// //                 >
// //                   Sign
// //                 </Button>
// //               )}

// //               {s.signedAt && (
// //                 <p className="text-xs text-gray-500 mt-2">
// //                   Signed: {new Date(s.signedAt).toLocaleString()}
// //                 </p>
// //               )}
// //             </div>
// //           ))}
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
// // export default ApprovalWorkflow;

// "use client";

// import React, { useState } from "react";
// import { CertificateSignatory } from "./libs/types";
// import SignatureModal from "./SignatureModal";
// import { Button } from "../ui";
// import { apiClient } from "./libs/apiClient";
// import { useToast } from "../lib/ToastProvider";
// import { CheckCircle, Lock, Clock } from "lucide-react";
// import { useQueryClient } from "@tanstack/react-query";

// interface ApprovalWorkflowProps {
//   workOrderId: string;
//   signatories: CertificateSignatory[];
//   onUpdate: (updated: CertificateSignatory[]) => void;
// }

// /**
//  * ApprovalWorkflow
//  * - Displays signatories in order of priority
//  * - Handles signature flow: opens SignatureModal, optimistic UI update, API persist, rollback on error
//  */
// export const ApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({
//   signatories,
//   onUpdate,
//   workOrderId,
// }) => {
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedSigner, setSelectedSigner] = useState<CertificateSignatory | null>(null);
//   const { push } = useToast();
//   const qc = useQueryClient();

//   const handleSign = (signer: CertificateSignatory) => {
//     setSelectedSigner(signer);
//     setModalOpen(true);
//   };

//   const isLocked = (signer: CertificateSignatory) => {
//     const prev = signatories.find((s) => (s.priority ?? 0) === (signer.priority ?? 0) - 1);
//     return prev ? !prev.approved : false;
//   };

//   const getStatusColor = (s: CertificateSignatory) => {
//     if (s.approved) return "text-green-600 border-green-500";
//     if (!s.approved && isLocked(s)) return "text-gray-400 border-gray-300";
//     return "text-yellow-600 border-yellow-500";
//   };

//   /**
//    * handleSaveFromModal
//    * - Called by SignatureModal after user saves a signature
//    * - Performs optimistic UI update, persists to API, invalidates queries
//    */
//   const handleSaveFromModal = async (updated: CertificateSignatory, rawSignatureDataUrl: string) => {
//     // Optimistic update locally
//     const prevSignatories = [...signatories];
//     const optimistic = signatories.map((s) => (s.id === updated.id ? updated : s));
//     onUpdate(optimistic);

//     setModalOpen(false);

//     try {
//       // Preferred: upload single signature image endpoint
//       const apiRes = await apiClient.uploadSignatureImage(workOrderId, updated.id, rawSignatureDataUrl);
//       // apiRes expected to contain updated signatory or workorder
//       // Optionally, refresh full signatories from API
//       await qc.invalidateQueries({ queryKey: ["workorders"] });
//       await qc.invalidateQueries({ queryKey: ["workorder", workOrderId] });

//       push({ type: "success", message: `${updated.name} signed successfully.` });

//       // Optionally notify next approver (backend will decide)
//       try {
//         await apiClient.notifyNextApprover(workOrderId);
//       } catch {
//         // non-fatal
//       }
//     } catch (err: unknown) {
//       // rollback optimistic update
//       onUpdate(prevSignatories);
//       push({ type: "error", message: `Failed to save signature: ${err?.message ?? err}` });
//       // Ensure fresh data
//       qc.invalidateQueries({ queryKey: ["workorders"] });
//       qc.invalidateQueries({ queryKey: ["workorder", workOrderId] });
//     }
//   };

//   return (
//     <div className="mt-8">
//       <h3 className="text-lg font-semibold mb-3">Approval Workflow</h3>

//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//         {signatories
//           .slice()
//           .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))
//           .map((s) => (
//             <div
//               key={s.id}
//               className={`border rounded-lg p-4 shadow-sm flex flex-col items-center text-center transition-all ${getStatusColor(
//                 s
//               )}`}
//             >
//               <p className="font-semibold text-base">{s.role || "Signatory"}</p>
//               <p className="text-sm mb-2 text-gray-600">{s.name}</p>

//               {s.signatureImage ? (
//                 <img
//                   src={s.signatureImage}
//                   alt={`${s.name} signature`}
//                   className="w-40 h-20 object-contain border border-gray-300 rounded-md mb-2"
//                 />
//               ) : (
//                 <div className="w-40 h-20 border border-dashed border-gray-300 flex items-center justify-center text-gray-400 mb-2">
//                   No Signature
//                 </div>
//               )}

//               {s.approved ? (
//                 <div className="flex items-center gap-1 text-green-600 text-sm">
//                   <CheckCircle className="w-4 h-4" /> Approved
//                 </div>
//               ) : isLocked(s) ? (
//                 <div className="flex items-center gap-1 text-gray-400 text-sm">
//                   <Lock className="w-4 h-4" /> Locked
//                 </div>
//               ) : (
//                 <div className="flex items-center gap-1 text-yellow-600 text-sm">
//                   <Clock className="w-4 h-4" /> Pending
//                 </div>
//               )}

//               {!s.approved && !isLocked(s) && (
//                 <Button
//                   size="sm"
//                   className="mt-3 bg-blue-700 hover:bg-blue-800 text-white"
//                   onClick={() => handleSign(s)}
//                 >
//                   Sign
//                 </Button>
//               )}

//               {s.signedAt && (
//                 <p className="text-xs text-gray-500 mt-2">
//                   Signed: {new Date(s.signedAt).toLocaleString()}
//                 </p>
//               )}
//             </div>
//           ))}
//       </div>

//       <SignatureModal
//         isOpen={modalOpen}
//         onClose={() => setModalOpen(false)}
//         signatory={selectedSigner}
//         onSave={handleSaveFromModal}
//       />
//     </div>
//   );
// };

// export default ApprovalWorkflow;
