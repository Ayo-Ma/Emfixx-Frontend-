// // components/workorders/WorkOrdersTable.tsx
// "use client";

// import React, { useMemo, useState } from "react";
// import InfiniteScroll from "react-infinite-scroll-component";
// import {
//   useInfiniteQuery,
//   useMutation,
//   useQueryClient,
// } from "@tanstack/react-query";
// import { FileIcon, FileEditIcon, Trash2 } from "lucide-react";
// import { useToast } from "../lib/ToastProvider";
// import ConfirmationDialog from "../lib/ConfirmationDialog";
// import WorkOrderModal from "./WorkOrderModal";
// import { WorkOrderDto } from "./libs/types";
// import { apiClient } from "./libs/apiClient";

// const PAGE_SIZE = 80;

// export interface WorkOrderPage {
//   data: WorkOrderDto[];
//   nextPage: boolean;
// }

// interface WorkOrdersTableProps {
//   mode?: "api" | "test";
//   search: string;
//   sortKey: keyof WorkOrderDto;
//   sortDir: "asc" | "desc";
//   selectedIds: Set<string | number>;
//   setSelectedIds: React.Dispatch<React.SetStateAction<Set<string | number>>>;
//   confirmOpen: boolean;
//   setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
// }

// const columns = [
//   { key: "id", label: "WO ID" },
//   { key: "title", label: "Description" },
//   { key: "type", label: "Type" },
//   { key: "priority", label: "Priority" },
//   { key: "assets", label: "Assets" },
//   { key: "location", label: "Location" },
//   // { key: "assignedPersonnel", label: "Personnel" },
//   { key: "status", label: "Status" },
// ];

// export const WorkOrdersTable: React.FC<WorkOrdersTableProps> = ({
//   mode = "api",
//   search,
//   sortKey,
//   sortDir,
//   selectedIds,
//   setSelectedIds,
//   confirmOpen,
//   setConfirmOpen,
// }) => {
//   const qc = useQueryClient();
//   const { push } = useToast();

//   const [modalOpen, setModalOpen] = useState(false);
//   const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
//   const [selectedWO, setSelectedWO] = useState<WorkOrderDto | undefined>(undefined);

//   const infinite = useInfiniteQuery<WorkOrderPage, Error>({
//     queryKey: ["workorders", mode],
//     queryFn: async ({ pageParam = 1 }) => {
//       const currentPage = typeof pageParam === "number" ? pageParam : 1;
//       if (mode === "test") {
//         await new Promise((r) => setTimeout(r, 300));
//         const testData: WorkOrderDto[] = Array.from({ length: PAGE_SIZE }, (_, i) => ({
//           id: `WO-${currentPage * 100 + i}`,
//           title: `Test Workorder ${currentPage * 100 + i}`,
//           type: ["Corrective", "Preventive"][i % 2],
//           category: "General",
//           status: ["Pending", "In Progress", "Completed"][i % 3],
//           priority: ["Low", "Medium", "High"][i % 3],
//           requestedBy: "User",
//           requestedDate: new Date().toISOString(),
//           location: "Plant A",
//           facility: "Main",
//           section: "Section 1",
//           assets: [],
//           description: "Test description",
//           checklist: "",
//           permits: [],
//           approvalPersonnel: [],
//           startDate: undefined,
//           endDate: undefined,
//           duration: undefined,
//           completionDate: undefined,
//           plannedDowntime: false,
//           downtimeDuration: undefined,
//           scheduleMethod: undefined,
//           linkedPM: undefined,
//           newPmStartDate: undefined,
//           newPmInterval: undefined,
//           newPmIntervalUnit: undefined,
//           newPmEndDate: undefined,
//           assignedPersonnel: [],
//           shiftAssigned: undefined,
//           supervisor: undefined,
//           externalContractor: undefined,
//           consumableTools: undefined,
//           parts: [],
//           completionNoteReq: false,
//           actualLabourHourReq: false,
//           supervisorApprovalReq: false,
//           certificateReq: false,
//           certificateSignatory: [],
//         }));
//         return { data: testData, nextPage: currentPage < 3 };
//       }
//       return await apiClient.listWorkOrders(currentPage, PAGE_SIZE);
//     },
//     getNextPageParam: (lastPage, pages) =>
//       lastPage.nextPage ? pages.length + 1 : undefined,
//     staleTime: 60 * 1000,
//     initialPageParam: 1, // ✅ FIXED
//   });

//   const items = (infinite.data?.pages ?? []).flatMap((p) => p.data);

//   const filtered = useMemo(() => {
//     const q = search.toLowerCase();
//     const f = items.filter(
//       (i) =>
//         i.title?.toLowerCase().includes(q) ||
//         String(i.id).toLowerCase().includes(q) ||
//         i.type?.toLowerCase().includes(q) ||
//         i.status?.toLowerCase().includes(q)
//     );
//     const sorted = [...f].sort((a, b) => {
//       const aVal = String((a as unknown as Record<string, unknown>)[sortKey] ?? "").toLowerCase();
// const bVal = String((b as unknown as Record<string, unknown>)[sortKey] ?? "").toLowerCase();

//       return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
//     });
//     return sorted;
//   }, [items, search, sortKey, sortDir]);

//   const deleteMut = useMutation({
//     mutationFn: async (ids: (string | number)[]) => {
//       if (mode === "test") {
//         await new Promise((r) => setTimeout(r, 300));
//         return ids;
//       }
//       await Promise.all(ids.map((id) => apiClient.deleteWorkOrder(id)));
//       return ids;
//     },
//     onSuccess: (ids) => {
//       qc.setQueryData<{ pages: WorkOrderPage[] }>(["workorders", mode], (old) => {
//         if (!old) return old;
//         const newPages = old.pages.map((p) => ({
//           ...p,
//           data: p.data.filter((d) => !ids.includes(d.id)),
//         }));
//         return { ...old, pages: newPages };
//       });
//       setSelectedIds(new Set());
//       push({ type: "success", message: `Deleted ${ids.length} work order(s)` });
//     },
//     onError: (err: Error) => push({ type: "error", message: `Delete failed: ${err.message}` }),
//   });

//   // const openCreate = () => {
//   //   setModalMode("create");
//   //   setSelectedWO(undefined);
//   //   setModalOpen(true);
//   // };

//   const openEdit = (wo: WorkOrderDto) => {
//     setModalMode("edit");
//     setSelectedWO(wo);
//     setModalOpen(true);
//   };

//   const openView = (wo: WorkOrderDto) => {
//     setModalMode("view");
//     setSelectedWO(wo);
//     setModalOpen(true);
//   };

//   const toggleSelect = (id: string | number) => {
//   setSelectedIds((prev) => {
//     const next = new Set(prev);
//     if (next.has(id)) {
//       next.delete(id);
//     } else {
//       next.add(id);
//     }
//     return next;
//   });
// };


//   const handleDeleteConfirmed = () => {
//     const ids = Array.from(selectedIds);
//     if (!ids.length) {
//       push({ type: "info", message: "No selection" });
//       setConfirmOpen(false);
//       return;
//     }
//     deleteMut.mutate(ids);
//     setConfirmOpen(false);
//   };

//   return (
//     <div className="flex flex-col h-full p-0 bg-white">
//       <InfiniteScroll
//         dataLength={filtered.length}
//         next={() => infinite.fetchNextPage()}
//         hasMore={!!infinite.hasNextPage}
//         loader={<div className=""></div>}
//         scrollableTarget="wo-scrollable"
//       >
//         <div id="wo-scrollable" className="max-h-[calc(100vh-300px)] overflow-y-auto">
//           <table className="min-w-full text-sm">
//             <thead className="sticky top-0 text-white bg-[#00104c] rounded-t-sm">
//               <tr>
//                 <th className="w-10 p-2">
//                   <input
//                     type="checkbox"
//                     checked={filtered.length > 0 && selectedIds.size === filtered.length}
//                     onChange={(e) =>
//                       e.target.checked
//                         ? setSelectedIds(new Set(filtered.map((i) => i.id)))
//                         : setSelectedIds(new Set())
//                     }
//                   />
//                 </th>
//                 {columns.map((col) => (
//                   <th key={col.key} className="p-1 text-left">
//                     {col.label}
//                   </th>
//                 ))}
//                 <th className="w-12 p-2 text-left">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {infinite.isLoading ? (
//                 Array.from({ length: 8 }).map((_, i) => (
//                   <tr key={i} className="animate-pulse">
//                     <td className="p-2">
//                       <div className="h-4 bg-gray-200 rounded"></div>
//                     </td>
//                     <td colSpan={8} className="p-2">
//                       <div className="h-4 bg-gray-200 rounded"></div>
//                     </td>
//                   </tr>
//                 ))
//               ) : filtered.length === 0 ? (
//                 <tr>
//                   <td colSpan={9} className="p-4 text-center text-gray-500">
//                     No work orders found
//                   </td>
//                 </tr>
//               ) : (
//                 filtered.map((wo) => (
//                   <tr key={wo.id} className="border-b border-gray-500 hover:bg-gray-100">
//                     <td className="p-1 text-center">
//                       <input
//                         type="checkbox"
//                         checked={selectedIds.has(wo.id)}
//                         onChange={() => toggleSelect(wo.id)}
//                       />
//                     </td>
//                     <td className="p-1">{wo.id}</td>
//                     <td className="p-1">{wo.title}</td>
//                     <td className="p-1">{wo.type}</td>
//                      <td className={`p-1 ${wo.priority === "Low" ? "bg-green-200" : wo.priority === "Medium" ? "bg-yellow-100" : "bg-red-200"}`}>{wo.priority}</td>
//                     <td className="p-1">{wo.assets?.length ?? 0}</td>
//                     <td className="p-1">{wo.location}</td>
//                     {/* <td className="p-1">{(wo.assignedPersonnel || []).join(", ")}</td> */}
//                      <td className={`p-1 ${wo.status === "Completed" ? "bg-green-200" : wo.status === "In Progress" ? "bg-yellow-100" : wo.status === "Scheduled" ? "bg-gray-200" : "bg-red-200"}`}>{wo.status}</td>
//                     <td className="flex gap-2 p-1">
//                       <button
//                         onClick={() => openView(wo)}
//                         className="text-sm hover:bg-gray-100"
//                       >
//                         <FileIcon className={"text-gray-600"} width={15} height={15} />
//                       </button>
//                       <button
//                         onClick={() => openEdit(wo)}
//                         className="text-sm hover:bg-gray-100"
//                       >
//                         <FileEditIcon className={"text-green-600"} width={15} height={15} />
//                       </button>
//                       <button
//                         onClick={() => {
//                           setSelectedIds(new Set([wo.id]));
//                           setConfirmOpen(true);
//                         }}
//                         className="text-sm hover:bg-gray-100"
//                       >
//                         <Trash2 className={"text-red-600"} width={15} height={15} />
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </InfiniteScroll>

//       <WorkOrderModal
//         open={modalOpen}
//         mode={modalMode}
//         initial={selectedWO}
//         onClose={() => setModalOpen(false)}
//         onSave={async (payload) => {
//           try {
//             if (mode === "test") {
//               push({ type: "success", message: "Test WO saved (mock)" });
//             } else if (modalMode === "create") {
//               await apiClient.createWorkOrder(payload);
//               push({ type: "success", message: "Work order created" });
//             } else if (modalMode === "edit") {
//               await apiClient.updateWorkOrder(payload.id, payload);
//               push({ type: "success", message: "Work order updated" });
//             }
//             await qc.invalidateQueries({ queryKey: ["workorders", mode] });
//             setModalOpen(false);
//           } catch (err) {
//             const e = err as Error;
//             push({ type: "error", message: `Save failed: ${e.message}` });
//           }
//         }}
//       />

//       <ConfirmationDialog
//         open={confirmOpen}
//         title="Delete work order(s)?"
//         message={`Delete ${selectedIds.size} selected work order(s)?`}
//         onConfirm={handleDeleteConfirmed}
//         onCancel={() => setConfirmOpen(false)}
//       />
//     </div>
//   );
// };

// export default WorkOrdersTable;

"use client";

import React, { useMemo, useState } from "react";
// import InfiniteScroll from "react-infinite-scroll-component";
import { FileIcon, FileEditIcon, Trash2 } from "lucide-react";
import { useToast } from "../ui/form/lib/ToastProvider";
import ConfirmationDialog from "../ui/form/lib/ConfirmationDialog";
import WorkOrderModal from "./WorkOrderModal";
import { WorkOrderDto, WorkOrderForm } from "./libs/types";
import { useWorkOrders } from "./hooks/useWorkOrders";

interface WorkOrdersTableProps {
  mode?: "api" | "test";
  search: string;
  sortKey: keyof WorkOrderDto;
  sortDir: "asc" | "desc";
  selectedIds: Set<string | number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<string | number>>>;
  confirmOpen: boolean;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const columns = [
  { key: "id", label: "WO ID" },
  { key: "title", label: "Description" },
  { key: "type", label: "Type" },
  { key: "priority", label: "Priority" },
  { key: "assets", label: "Assets" },
  { key: "location", label: "Location" },
  { key: "status", label: "Status" },
];

export const WorkOrdersTable: React.FC<WorkOrdersTableProps> = ({
  mode = "api",
  search,
  sortKey,
  sortDir,
  selectedIds,
  setSelectedIds,
  confirmOpen,
  setConfirmOpen,
}) => {
  const { push } = useToast();

  // ✅ Use WorkOrders hook with mode awareness
  const {
    workOrders,
    isLoading,
    // hasNextPage,
    // fetchNextPage,
    createWorkOrder,
    updateWorkOrder,
    deleteWorkOrder,
    refetch,
  } = useWorkOrders(mode);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedWO, setSelectedWO] = useState<WorkOrderDto | undefined>(undefined);

  // ✅ Search + sort memoization
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const f = workOrders.filter(
      (i) =>
        i.title?.toLowerCase().includes(q) ||
        String(i.id).toLowerCase().includes(q) ||
        i.type?.toLowerCase().includes(q) ||
        i.status?.toLowerCase().includes(q)
    );
    return f.sort((a, b) => {

      const aVal = String((a as unknown as Record<string, unknown>)[sortKey] ?? "").toLowerCase();
      const bVal = String((b as unknown as Record<string, unknown>)[sortKey] ?? "").toLowerCase();

      // const aVal = String((a as any)[sortKey] ?? "").toLowerCase();
      // const bVal = String((b as any)[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });
  }, [workOrders, search, sortKey, sortDir]);

  // const toggleSelect = (id: string | number) => {
  //   setSelectedIds((prev) => {
  //     const next = new Set(prev);
  //     next.has(id) ? next.delete(id) : next.add(id);
  //     return next;
  //   });
  // };

   const toggleSelect = (id: string | number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ✅ Delete selected items
  const handleDeleteConfirmed = async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) {
      push({ type: "info", message: "No selection" });
      setConfirmOpen(false);
      return;
    }

    try {
      for (const id of ids) await deleteWorkOrder(String(id));
      setSelectedIds(new Set());
      push({ type: "success", message: `Deleted ${ids.length} work order(s)` });
    } catch (err) {
      const e = err as Error;
      push({ type: "error", message: `Delete failed: ${e.message}` });
    }
    setConfirmOpen(false);
  };

  const openView = (wo: WorkOrderDto) => {
    setModalMode("view");
    setSelectedWO(wo);
    setModalOpen(true);
  };

  const openEdit = (wo: WorkOrderDto) => {
    setModalMode("edit");
    setSelectedWO(wo);
    setModalOpen(true);
  };

  const handleSave = async (payload: WorkOrderForm) => {
    try {
      if (modalMode === "create") {
        await createWorkOrder(payload);
        push({ type: "success", message: "Work order created" });
      } else if (modalMode === "edit") {
        await updateWorkOrder({ id: payload.id!, payload });
        push({ type: "success", message: "Work order updated" });
      }
      await refetch();
      setModalOpen(false);
    } catch (err) {
      const e = err as Error;
      push({ type: "error", message: `Save failed: ${e.message}` });
    }
  };

  return (
    <div className="flex flex-col h-full p-0 bg-white">
      {/* ✅ Infinite Scroll Container */}
      {/* <InfiniteScroll
        dataLength={filtered.length}
        next={fetchNextPage}
        hasMore={!!hasNextPage}
        loader={<div className="p-2 text-center text-gray-400">Loading more...</div>}
        scrollableTarget="wo-scrollable"
      > */}
        <div id="wo-scrollable" className="max-h-[calc(100vh-300px)] overflow-y-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 text-white bg-[#00104c] rounded-t-sm">
              <tr>
                <th className="w-10 p-2">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.size === filtered.length}
                    onChange={(e) =>
                      e.target.checked
                        ? setSelectedIds(new Set(filtered.map((i) => i.id)))
                        : setSelectedIds(new Set())
                    }
                  />
                </th>
                {columns.map((col) => (
                  <th key={col.key} className="p-1 text-left">
                    {col.label}
                  </th>
                ))}
                <th className="w-12 p-2 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading && !filtered.length ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-4 text-center text-gray-500">
                    No work orders found
                  </td>
                </tr>
              ) : (
                filtered.map((wo) => (
                  <tr key={wo.id} className="border-b border-gray-500 hover:bg-gray-100">
                    <td className="p-1 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(wo.id)}
                        onChange={() => toggleSelect(wo.id)}
                      />
                    </td>
                    <td className="p-1">{wo.id}</td>
                    <td className="p-1">{wo.title}</td>
                    <td className="p-1">{wo.type}</td>
                    <td
                      className={`p-1 ${
                        wo.priority === "Low"
                          ? "bg-green-200"
                          : wo.priority === "Medium"
                          ? "bg-yellow-100"
                          : "bg-red-200"
                      }`}
                    >
                      {wo.priority}
                    </td>
                    <td className="p-1">{wo.assets?.length ?? 0}</td>
                    <td className="p-1">{wo.location}</td>
                    <td
                      className={`p-1 ${
                        wo.status === "Completed"
                          ? "bg-green-200"
                          : wo.status === "In Progress"
                          ? "bg-yellow-100"
                          : wo.status === "Scheduled"
                          ? "bg-gray-200"
                          : "bg-red-200"
                      }`}
                    >
                      {wo.status}
                    </td>
                    <td className="flex gap-2 p-1">
                      <button onClick={() => openView(wo)}>
                        <FileIcon className="text-gray-600" width={15} height={15} />
                      </button>
                      <button onClick={() => openEdit(wo)}>
                        <FileEditIcon className="text-green-600" width={15} height={15} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedIds(new Set([wo.id]));
                          setConfirmOpen(true);
                        }}
                      >
                        <Trash2 className="text-red-600" width={15} height={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      {/* </InfiniteScroll> */}

      {/* ✅ Work Order Modal */}
      <WorkOrderModal
        open={modalOpen}
        mode={modalMode}
        initial={selectedWO}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      {/* ✅ Delete Confirmation */}
      <ConfirmationDialog
        open={confirmOpen}
        title="Delete work order(s)?"
        message={`Delete ${selectedIds.size} selected work order(s)?`}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default WorkOrdersTable;
