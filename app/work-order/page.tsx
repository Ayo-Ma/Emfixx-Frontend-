"use client";

import React, { useState } from "react";

import { PlusIcon } from "lucide-react";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import WorkOrdersTable from "app/components/workoders/WorkOrdersTable";
import { SubNav } from "app/components/common/SubNav";
import { WorkOrderDto } from "app/components/workoders/libs/types";
// import { QueryClientProviderWrapper } from "app/components/lib/queryClient";
import WorkOrderModal from "app/components/workoders/WorkOrderModal";
// import { apiClient } from "app/components/workoders/libs/apiClient";
import { WorkOrderSummary } from "app/components/workoders/WorkOrderSummary";
import ProtectedRoute from "app/components/auth/ProtectedRoute";
// import { useWorkOrders } from "app/components/workoders/hooks/useWorkOrders";

const WorkordersPage: React.FC = () => {

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [assetsSortKey, setassetsSortKey] = useState<keyof WorkOrderDto>("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");

  // const {
  //     createWorkOrder,
  //   } = useWorkOrders("test");
  
  
    // const qc = useQueryClient();
  const { push } = useToast();
  
  const handleImport = () => {
  push({ type: "info", message: "Import not yet implemented" });

  };
  
  const handleExport = () => {
   push({ type: "info", message: "Export not yet implemented" });
  };
  
    const openCreate = () => {
      setModalMode("create");
      setModalOpen(true);
    };
    
    return (
         
  <ProtectedRoute>
    <DashboardLayout
      navbarTitle="Work Orders"
      navbarButtonText="Add New Workorder"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full h-full">
        {/* ✅ Add Workorders table or content here later */}

<WorkOrderSummary/>

              <div className="flex items-center justify-center gap-2 mb-4">
                   
                  <SubNav
                  title={"Work Order"}
                  search={search}
                  onSearch={setSearch}
                  // onDelete={handleDelete}
                  onDelete={() => setConfirmOpen(true)}
                  deleteDisabled={!selectedIds.size}
                  onImport={handleImport}
                  onExport={handleExport}
                  onSort={(key, dir) => {
                    setassetsSortKey(key as keyof WorkOrderDto);
                    setSortDir(dir);
                  }}
                  sortOptions={[
                    { key: "title", label: "Tiltle" },
                    { key: "type", label: "Type" },
                     { key: "priority", label: "Priority" },
                    { key: "location", label: "Location" },
                     { key: "status", label: "Status" },
                  ]}
                  selectedCount={selectedIds.size}
                  /> 
                  </div>

          <WorkOrdersTable
            mode="test"
          search={search}
          sortKey={assetsSortKey}
          sortDir={sortDir}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          confirmOpen={confirmOpen}
          setConfirmOpen={setConfirmOpen}
          />

          <WorkOrderModal
            open={modalOpen}
            mode={modalMode}
            initial={undefined}
            onClose={() => setModalOpen(false)}
            onSave={async (payload) => {
              try {
                if (modalMode === "create") {
                  // await createWorkOrder(payload);
                  push({ type: "success", message: "Work Order created" });
                }
              //  await qc.invalidateQueries({ queryKey: ["assets", mode] });
                setModalOpen(false);
              } catch (err) {
                const e = err as Error;
                push({ type: "error", message: `Save failed: ${e.message}` });
                  }
            }}
          />

      </div>
    </DashboardLayout>
    </ProtectedRoute>
  );
};

export default WorkordersPage;

// app/workorders/page.tsx

// "use client";
// import React from "react";
// import DashboardLayout from "../components/layouts/DashboardLayout";
// // import { WorkOrderSummary } from "app/components/workoders/WorkOrderSummary";
// import WorkOrdersTable from "app/components/workoders/WorkOrdersTable";


// export default function WorkOrdersPage() {
//   return (
//     <DashboardLayout>
//       <div className="flex flex-col h-full">
//         {/* <WorkOrderSummary /> */}
//         {/* <WorkOrdersTable /> */}
//       </div>
//     </DashboardLayout>
//   );
// }

