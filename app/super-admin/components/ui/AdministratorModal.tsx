"use client";

import React, { useEffect, useState } from "react";
import isEqual from "lodash/isEqual";
import { Modal, Input, Select } from "app/components/ui";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { PlusIcon, SaveIcon, EyeIcon } from "lucide-react";

/* =========================
Types
========================= */
export type AdministratorForm = {
  id?: string;
  fullName: string;
  email: string;
  role: string;
  organizationId: string;
  status: "Active" | "Disabled";
};

const defaultForm: AdministratorForm = {
  fullName: "",
  email: "",
  role: "Organization Admin",
  organizationId: "",
  status: "Active",
};

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: AdministratorForm;
  onClose: () => void;
  onSave?: (payload: AdministratorForm) => Promise<void> | void;
};

/* =========================
Component
========================= */
export const AdministratorModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const [form, setForm] = useState<AdministratorForm>(defaultForm);
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  /* =========================
Init / Reset
========================= */
  useEffect(() => {
    if (!open) return;

    if (initial) {
      setForm({ ...defaultForm, ...initial });
    } else {
      setForm(defaultForm);
    }
  }, [open, initial]);

  const setField = <K extends keyof AdministratorForm>(
    key: K,
    value: AdministratorForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* =========================
Close Handling (Unsaved)
========================= */
  const handleModalClose = () => {
    const base = initial ?? defaultForm;
    const hasChanges = !isEqual(form, base);

    if (hasChanges) {
      setConfirmClose(true);
      setPendingClose(true);
      return;
    }

    onClose();
  };

  /* =========================
Save
========================= */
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
        onClose={handleModalClose}
        size="lg"
        title={
          isCreate
            ? "Create Administrator"
            : isEdit
            ? `Edit Administrator | ${initial?.fullName}`
            : `Administrator Details | ${initial?.fullName}`
        }
        showFooter
        showSave={isView}
        saveLabel={isCreate ? "Create Administrator" : "Save Changes"}
        saveIcon={isCreate ? <PlusIcon /> : <SaveIcon />}
        onSave={handleSave}
      >
        <div className="flex flex-col gap-4">
          {/* Row 1 */}
          <div className="flex gap-4">
            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Full Name</label>
              <Input
                value={form.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                placeholder="e.g. John Doe"
                disabled={isView}
              />
            </div>

            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="admin@company.com"
                disabled={isView || isEdit}
              />
            </div>
          </div>

          {/* Row 2 */}
          <div className="flex gap-4">
            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Role</label>
              <Select
                value={form.role}
                onChange={(e) => setField("role", e.target.value)}
                disabled={isView}
                options={[
                  { value: "System Admin", label: "System Admin" },
                  {
                    value: "Organization Admin",
                    label: "Organization Admin",
                  },
                  { value: "Read Only Admin", label: "Read Only Admin" },
                ]}
              />
            </div>

            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Organization</label>
              <Select
                value={form.organizationId}
                onChange={(e) =>
                  setField("organizationId", e.target.value)
                }
                disabled={isView}
                options={[
                  { value: "org-001", label: "ABC Manufacturing" },
                  { value: "org-002", label: "Delta Energy Ltd" },
                  { value: "org-003", label: "Prime Logistics" },
                ]}
              />
            </div>
          </div>

          {/* Row 3 */}
          <div className="flex gap-4">
            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Status</label>
              <Select
                value={form.status}
                onChange={(e) =>
                  setField("status", e.target.value as "Active" | "Disabled")
                }
                disabled={isView}
                options={[
                  { value: "Active", label: "Active" },
                  { value: "Disabled", label: "Disabled" },
                ]}
              />
            </div>

            {isView && (
              <div className="flex items-end">
                <EyeIcon className="w-5 h-5 text-gray-400" />
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Unsaved changes confirmation */}
      <ConfirmationDialog
        open={confirmClose}
        title="Discard changes?"
        message="You have unsaved changes. Are you sure you want to close without saving?"
        onConfirm={() => {
          setConfirmClose(false);
          if (pendingClose) {
            setPendingClose(false);
            onClose();
          }
        }}
        onCancel={() => {
          setConfirmClose(false);
          setPendingClose(false);
        }}
      />
    </>
  );
};