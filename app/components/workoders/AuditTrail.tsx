// // app/components/workorders/AuditTrail.tsx
// "use client";

// import React from "react";

// export interface WorkOrderLog {
//   id: string;
//   workOrderId: string;
//   action: string;
//   user: string;
//   timestamp: string;
//   metadata?: Record<string, any>;
// }

// export const AuditTrail: React.FC<{ logs: WorkOrderLog[] }> = ({ logs }) => {
//   if (!logs?.length) return <div className="text-sm text-gray-500">No activity yet.</div>;

//   return (
//     <div className="space-y-2">
//       {logs.map((l) => (
//         <div key={l.id} className="p-3 bg-white border rounded-md shadow-sm">
//           <div className="flex justify-between items-start">
//             <div>
//               <div className="text-sm font-medium">{l.action}</div>
//               <div className="text-xs text-gray-500">{l.metadata?.details ?? ""}</div>
//             </div>
//             <div className="text-right text-xs text-gray-400">
//               <div>{l.user}</div>
//               <div>{new Date(l.timestamp).toLocaleString()}</div>
//             </div>
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// };
