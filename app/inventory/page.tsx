// app/inventory/page.tsx
"use client";
import React, { useState } from "react";
// import { QueryClientProviderWrapper } from "../components/lib/queryClient";
import { useToast} from "../components/lib/ToastProvider";
import { AssetsTable } from "../components/inventory/ui/AssetsTable";
import { PartsTable } from "../components/inventory/ui/PartsTable";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { Button } from "../components/ui";

import { SubNav } from "../components/common/SubNav";
import { PlusIcon } from "lucide-react";
import { AssetDto, PartDto } from "../components/inventory/libs/types";
import { PartModal } from "../components/inventory/ui/PartModal";
import { apiClient } from "../components/inventory/libs/apiClient";
import { AssetModal } from "../components/inventory/ui/AssetModal";
import { WorkOrderSummary } from "app/components/workoders/WorkOrderSummary";
import ProtectedRoute from "app/components/auth/ProtectedRoute";
// import { useQueryClient } from "@tanstack/react-query";

export const InventoryPage: React.FC = () => {
  const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  
  

  const [assetsSortKey, setassetsSortKey] = useState<keyof AssetDto>("name");
    const [partsSortKey, setpartsSortKey] = useState<keyof PartDto>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
   const [tab, setTab] = useState<"assets" | "parts">("assets");
    const [modalOpen, setModalOpen] = useState(false);
     const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");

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
       navbarTitle={tab === "assets" ? "Asset Inventory" : "Part Inventory"}
       navbarButtonText={tab === "assets" ? "Add New Asset" : "Add New Part"}
        navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
        navbarButtonClick={openCreate}
        >
          

        <div className="flex flex-col w-full h-fit">
          
          <WorkOrderSummary/>

          <div className="flex items-center justify-center gap-2 mb-4">
           <Button onClick={() => setTab("assets")} className={`px-4 py-2 rounded-[8px] h-[32px] min-w-18  ${tab === "assets" ? "text-white" : "bg-gray-200 text-gray-800"}`}>Assets </Button>
            <Button onClick={() => setTab("parts")} className={`px-4 py-2 rounded-[8px] h-[32px] min-w-18  ${tab === "parts" ? " text-white" : "bg-gray-200 text-gray-800"}`}>Parts</Button>
          <SubNav
          title={tab === "assets" ? "Assets" : "Parts"}
          search={search}
          onSearch={setSearch}
          // onDelete={handleDelete}
          onDelete={() => setConfirmOpen(true)}
          deleteDisabled={!selectedIds.size}
          onImport={handleImport}
          onExport={handleExport}
          onSort={(key, dir) => {
            if (tab === "assets") setassetsSortKey(key as keyof AssetDto);
            if (tab === "parts") setpartsSortKey(key as keyof PartDto);
            setSortDir(dir);
          }}
          sortOptions={[
            { key: "name", label: "Name" },
            { key: "status", label: "Status" },
          ]}
          selectedCount={selectedIds.size}
          /> 
          </div>
          

          <div>
            {tab === "assets" ? (
              <AssetsTable
        mode="test"
        search={search}
        sortKey={assetsSortKey}
        sortDir={sortDir}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        confirmOpen={confirmOpen}
        setConfirmOpen={setConfirmOpen}
      />
        // <AssetsTable mode="api" search={search} sortKey={assetsSortKey} sortDir={sortDir} />
      ) : (
              <PartsTable
        mode="test"
        search={search}
        sortKey={partsSortKey}
        sortDir={sortDir}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        confirmOpen={confirmOpen}
        setConfirmOpen={setConfirmOpen}
      />

        // <PartsTable mode="api" search={search} sortKey={partsSortKey} sortDir={sortDir} />
      )}

      {tab === "assets" ? (
             <AssetModal
                     open={modalOpen}
                     mode={modalMode}
                     initial={undefined}
                     onClose={() => setModalOpen(false)}
                     onSave={async (payload) => {
                       try {
                         if (modalMode === "create") {
                           await apiClient.createAsset(payload);
                           push({ type: "success", message: "Asset created" });
                         }
                        //  await qc.invalidateQueries({ queryKey: ["assets", mode] });
                         setModalOpen(false);
                       } catch (err) {
                         const e = err as Error;
                         push({ type: "error", message: `Save failed: ${e.message}` });
                           }
                     }}
                   />
        // <AssetsTable mode="api" search={search} sortKey={assetsSortKey} sortDir={sortDir} />
      ) : (
               <PartModal
              open={modalOpen}
              mode={modalMode}
              initial={undefined}
              onClose={() => setModalOpen(false)}
              onSave={async (payload) => {
                try {
                   if (modalMode === "create") {
                    await apiClient.createPart(payload);
                    push({ type: "success", message: "Part created" });
                  } 
                  // await qc.invalidateQueries({ queryKey: ["parts", "api"] });
                  setModalOpen(false);
                  // modalOpen1 = false;
                } catch (err) {
                  const e = err as Error;
                  push({ type: "error", message: `Save failed: ${e.message}` });
               
                }
              }}
            />
      )}
          </div>
        </div>
        </DashboardLayout>
   
    </ProtectedRoute>
    
  );
};

export default InventoryPage;
