"use client";

import React, { useEffect, useState } from "react";
import isEqual from "lodash/isEqual";
import { Modal, Input, Select, Checkbox, Switch } from "app/components/ui";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { PlusIcon, SaveIcon, EyeIcon } from "lucide-react";

/* =========================
Types
========================= */
export type RolePermissions = {
  assetManagement: {
    viewAssets: boolean;
    createAssets: boolean;
    updateAssets: boolean;
    deleteAssets: boolean;
  };
  workOrders: {
    viewWO: boolean;
    createWO: boolean;
    updateWO: boolean;
    approveWO: boolean;
    closeWO: boolean;
  };
  preventiveMaintenance: {
    viewPM: boolean;
    createPM: boolean;
    updatePM: boolean;
  };
  inventory: {
    viewInventory: boolean;
    issueSpareParts: boolean;
    receiveSpareParts: boolean;
  };
  procurement: {
    viewPRPO: boolean;
    createPRPO: boolean;
    approvePRPO: boolean;
  };
  administration: {
    viewUsers: boolean;
    createUsers: boolean;
    updateUsers: boolean;
    viewReports: boolean;
    viewAuditLogs: boolean;
    systemConfiguration: boolean;
    configureWorkflows: boolean;
  };
};

export type RoleForm = {
  id?: string;
  name: string;
  organizationId: string;
  category: string;
  status: "Active" | "Inactive";
  description: string;
  permissions: RolePermissions;
};

const defaultForm: RoleForm = {
  name: "",
  organizationId: "",
  category: "",
  status: "Active",
  description: "",
  permissions: {
    assetManagement: {
      viewAssets: false,
      createAssets: false,
      updateAssets: false,
      deleteAssets: false,
    },
    workOrders: {
      viewWO: false,
      createWO: false,
      updateWO: false,
      approveWO: false,
      closeWO: false,
    },
    preventiveMaintenance: {
      viewPM: false,
      createPM: false,
      updatePM: false,
    },
    inventory: {
      viewInventory: false,
      issueSpareParts: false,
      receiveSpareParts: false,
    },
    procurement: {
      viewPRPO: false,
      createPRPO: false,
      approvePRPO: false,
    },
    administration: {
      viewUsers: false,
      createUsers: false,
      updateUsers: false,
      viewReports: false,
      viewAuditLogs: false,
      systemConfiguration: false,
      configureWorkflows: false,
    },
  },
};

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: RoleForm;
  onClose: () => void;
  onSave?: (payload: RoleForm) => Promise<void> | void;
};

/* =========================
Component
========================= */
export const RoleModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
}) => {
  const isCreate = mode === "create";
  const isView = mode === "view";

  const [form, setForm] = useState<RoleForm>(defaultForm);
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  /* =========================
Init
========================= */
  useEffect(() => {
    if (!open) return;
    setForm(initial ? { ...defaultForm, ...initial } : defaultForm);
  }, [open, initial]);

  const setField = <K extends keyof RoleForm>(
    key: K,
    value: RoleForm[K]
  ) => setForm((p) => ({ ...p, [key]: value }));

  const togglePermission = <
    G extends keyof RolePermissions,
    K extends keyof RolePermissions[G]
  >(
    group: G,
    key: K
  ) => {
    setForm((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [group]: {
          ...prev.permissions[group],
          [key]: !prev.permissions[group][key],
        },
      },
    }));
  };

  /* =========================
Close Handling
========================= */
  const handleClose = () => {
    const base = initial ?? defaultForm;
    if (!isEqual(form, base)) {
      setConfirmClose(true);
      setPendingClose(true);
      return;
    }
    onClose();
  };

  const handleSave = async () => {
    if (isView) return;
    await onSave?.(form);
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <Modal
        isOpen={open}
        onClose={handleClose}
        size="xl"
        title={
          isCreate
            ? "Create Role"
            : isView
            ? `Role Details | ${initial?.name}`
            : `Edit Role | ${initial?.name}`
        }
        showFooter={true}
        showSave={isView}
        saveLabel={isCreate ? "Create Role" : "Save Changes"}
        saveIcon={isCreate ? <PlusIcon /> : <SaveIcon />}
        onSave={handleSave}
      >
        <div className="flex flex-col gap-6">
          {/* Header Fields */}
          <div className="flex justify-between w-full gap-2">
            <div className="flex items-center w-full gap-2">
                <label className="text-sm font-bold w-fit">Name:</label>
                <Input
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                disabled={isView}
                required
                />
            </div>
            
            <div className="flex items-center w-full gap-2">
                <label className="text-sm font-bold w-fit">Category:</label>
                <Select
                value={form.category}
                 onChange={(e) => setField("category", e.target.value)}
                conclassName="w-full"
                disabled={isView}
                options={[
                    { value: "Admin", label: "Administrator" },
                    { value: "Maintenance", label: "Maintenance" },
                ]}
                />
            </div>

            <div className="flex items-center w-full gap-2">
                <label className="text-sm font-bold w-fit">Organization:</label>
                <Select
              value={form.organizationId}
               onChange={(e) => setField("organizationId", e.target.value)}
              disabled={isView}
              conclassName="w-full"
              options={[
                { value: "org-001", label: "ABC Manufacturing" },
                { value: "org-002", label: "Delta Energy Ltd" },
              ]}
            />
            </div>
            
            <div className="flex items-center gap-2">
                <label className="text-sm font-bold w-fit">Status:</label>
               <Switch
                checked={form.status === "Active"}
                disabled={isView}
                onChange={(value) =>
                setField("status", value ? "Active" : "Inactive")
                }
            />
            </div>
            
          
          </div>
            <div className="flex items-center gap-2">
                <label className="text-sm font-bold w-fit">Description:</label>
                    <Input
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                disabled={isView}
            />
            </div>
         

          {/* Permissions */}
          <div className="p-0 space-y-4 border rounded-xl">
            <h4 className="font-semibold">Permissions</h4>

            {(
              Object.entries(form.permissions) as [
                keyof RolePermissions,
                RolePermissions[keyof RolePermissions]
              ][]
            ).map(([group, perms]) => (
              <div key={group}>
                <p className="mb-2 font-medium capitalize">
                  {String(group).replace(/([A-Z])/g, " $1")}
                </p>

                <div className="grid grid-cols-4 gap-3">
                  {(
                    Object.entries(perms) as [
                      keyof typeof perms,
                      boolean
                    ][]
                  ).map(([key, value]) => (
                    <Checkbox
                      key={String(key)}
                      label={String(key).replace(/([A-Z])/g, " $1")}
                      checked={value}
                      disabled={isView}
                      onChange={() =>
                        togglePermission(group, key)
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {isView && (
            <div className="flex justify-end">
              <EyeIcon className="w-5 h-5 text-gray-400" />
            </div>
          )}
        </div>
      </Modal>

      <ConfirmationDialog
        open={confirmClose}
        title="Discard changes?"
        message="You have unsaved changes. Close without saving?"
        onConfirm={() => {
          setConfirmClose(false);
          if (pendingClose) onClose();
        }}
        onCancel={() => setConfirmClose(false)}
      />
    </>
  );
};