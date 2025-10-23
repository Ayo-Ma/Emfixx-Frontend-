// "use client";

// import React, { useState } from "react";
// import { WorkOrderDto } from "./libs/types";
// import { Card, CardContent } from "../ui/card";
// import { Separator } from "../ui/separator";
// import { Printer, ArrowLeft } from "lucide-react";
// import ApprovalWorkflow from "./ApprovalWorkflow";
// import { Button } from "../ui";

// interface WorkOrderDetailsViewProps {
//   workOrder: WorkOrderDto;
//   onBack?: () => void;
//   onPrint?: () => void;
// }

// export const WorkOrderDetailsView: React.FC<WorkOrderDetailsViewProps> = ({
//   workOrder,
//   onBack,
//   onPrint,
// }) => {

//     // inside WorkOrderDetailsView or similar
// const [signatories, setSignatories] = useState(workOrder.certificateSignatory);

//   const {
//     id,
//     title,
//     type,
//     category,
//     status,
//     priority,
//     requestedBy,
//     requestedDate,
//     location,
//     facility,
//     section,
//     assets,
//     description,
//     checklist,
//     permits,
//     approvalPersonnel,
//     startDate,
//     endDate,
//     duration,
//     plannedDowntime,
//     downtimeDuration,
//     scheduleMethod,
//     assignedPersonnel,
//     supervisor,
//     externalContractor,
//     consumableTools,
//     parts,
//     completionDate,
//     completionNoteReq,
//     supervisorApprovalReq,
//     actualLabourHourReq,
//     certificateReq,
//     certificateSignatory,
//   } = workOrder;

//   return (
//     <div className="max-w-5xl p-6 mx-auto text-gray-800 bg-white rounded-lg shadow-md print:max-w-full print:p-0">
//       {/* Header Buttons */}
//       <div className="flex items-center justify-between mb-4 print:hidden">
//         <div className="flex gap-2">
//           {onBack && (
//             <Button variant="outline" onClick={onBack}>
//               <ArrowLeft className="w-4 h-4 mr-2" /> Back
//             </Button>
//           )}
//           {onPrint && (
//             <Button onClick={onPrint}>
//               <Printer className="w-4 h-4 mr-2" /> Print
//             </Button>
//           )}
//         </div>
//         <div className="text-right">
//           <p className="text-sm text-gray-500">Work Order ID</p>
//           <p className="text-lg font-semibold">{id}</p>
//         </div>
//       </div>

//       <h2 className="mb-2 text-2xl font-bold">{title}</h2>
//       <p className="mb-4 text-gray-500">
//         Type: {type} | Category: {category} | Priority:{" "}
//         <span
//           className={`font-semibold ${
//             priority === "High"
//               ? "text-red-600"
//               : priority === "Medium"
//               ? "text-yellow-600"
//               : "text-green-600"
//           }`}
//         >
//           {priority}
//         </span>
//       </p>
    
// <ApprovalWorkflow
//   workOrderId={workOrder.id}
//   signatories={signatories}
//   onUpdate={(updated) => {
//     setSignatories(updated);
//     // optionally persist whole list:
//     // updateSignatories(workOrder.id, updated).catch(() => { /* handled by hook or show toast */ });
//   }}
// />

//       <Separator className="mb-4" />

//       {/* Section 1: Request Details */}
//       <Section title="Request Details">
//         <Field label="Requested By" value={requestedBy} />
//         <Field label="Requested Date" value={requestedDate} />
//         <Field label="Status" value={status} />
//         <Field label="Supervisor" value={supervisor} />
//       </Section>

//       {/* Section 2: Location & Assets */}
//       <Section title="Location & Assets">
//         <Field label="Location" value={location} />
//         <Field label="Facility" value={facility} />
//         <Field label="Section" value={section} />
//         <Field
//           label="Assets"
//           value={assets?.map((a) => a.name || a.id).join(", ") || "-"}
//         />
//       </Section>

//       {/* Section 3: Description & Permits */}
//       <Section title="Description & Permits">
//         <Field label="Description" value={description} full />
//         <Field label="Checklist" value={checklist} full />
//         <Field label="Permits" value={permits?.join(", ")} />
//         <Field
//           label="Approval Personnel"
//           value={approvalPersonnel?.join(", ")}
//         />
//       </Section>

//       {/* Section 4: Planning & Scheduling */}
//       <Section title="Planning & Scheduling">
//         <Field label="Start Date" value={startDate} />
//         <Field label="End Date" value={endDate} />
//         <Field label="Duration" value={duration} />
//         <Field label="Schedule Method" value={scheduleMethod} />
//         <Field
//           label="Planned Downtime"
//           value={plannedDowntime ? "Yes" : "No"}
//         />
//         {plannedDowntime && (
//           <Field label="Downtime Duration" value={downtimeDuration} />
//         )}
//       </Section>

//       {/* Section 5: Resources & Parts */}
//       <Section title="Resources & Materials">
//         <Field
//           label="Assigned Personnel"
//           value={assignedPersonnel?.join(", ")}
//           full
//         />
//         <Field label="External Contractor" value={externalContractor} />
//         <Field label="Consumable Tools" value={consumableTools} full />
//         <Field
//           label="Parts"
//           value={
//             parts && parts.length
//               ? parts.map((p) => `${p.name} (${p.quantity} ${p.uom || ""})`).join(", ")
//               : "-"
//           }
//           full
//         />
//       </Section>

//       {/* Section 6: Completion & Certification */}
//       <Section title="Completion & Certification">
//         <Field label="Completion Date" value={completionDate} />
//         <Field
//           label="Completion Note Required"
//           value={completionNoteReq ? "Yes" : "No"}
//         />
//         <Field
//           label="Supervisor Approval Required"
//           value={supervisorApprovalReq ? "Yes" : "No"}
//         />
//         <Field
//           label="Actual Labour Hour Required"
//           value={actualLabourHourReq ? "Yes" : "No"}
//         />
//         <Field label="Certificate Required" value={certificateReq ? "Yes" : "No"} />
//         {certificateReq && (
//           <Field
//             label="Signatories"
//             value={
//               certificateSignatory?.map((s) => s.name).join(", ") || "Not Assigned"
//             }
//             full
//           />
//         )}
//       </Section>

//       <Separator className="my-4" />

//       <div className="mt-6 text-xs text-center text-gray-500">
//         © {new Date().getFullYear()} CMMS System — Work Order Report
//       </div>
//     </div>
//   );
// };

// // -------------------- Helper Components -------------------- //

// const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
//   title,
//   children,
// }) => (
//   <Card className="mb-4 border border-gray-200">
//     <CardContent className="p-4">
//       <h3 className="mb-3 text-lg font-semibold text-gray-800">{title}</h3>
//       <div className="grid gap-3 sm:grid-cols-2">{children}</div>
//     </CardContent>
//   </Card>
// );

// const Field: React.FC<{ label: string; value?: unknown; full?: boolean }> = ({
//   label,
//   value,
//   full,
// }) => (
//   <div className={`${full ? "sm:col-span-2" : ""}`}>
//     <p className="text-xs text-gray-500 uppercase">{label}</p>
//     <p className="text-sm font-medium text-gray-800">
//       {value || <span className="text-gray-400">—</span>}
//     </p>
//   </div>
// );
// // -------------------- End of Helper Components -------------------- //