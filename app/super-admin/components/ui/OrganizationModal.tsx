"use client";

import React, { useEffect, useState } from "react";
import isEqual from "lodash/isEqual";
import { Modal, Input, Select } from "app/components/ui";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { PlusIcon, SaveIcon, EyeIcon } from "lucide-react";

/* =========================
Types
========================= */
export type OrganizationForm = {
  id?: string;
  name: string;
  address: string;
  phone: string;
  plan: string;
  status: "Active" | "Suspended";
  adminEmail: string;
  maxUsers: number;
};

const defaultForm: OrganizationForm = {
  name: "",
  address: "",
  phone: "",
  plan: "Starter",
  status: "Active",
  adminEmail: "",
  maxUsers: 5,
};

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: OrganizationForm;
  onClose: () => void;
  onSave?: (payload: OrganizationForm) => Promise<void> | void;
};

/* =========================
Component
========================= */
export const OrganizationModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const [form, setForm] = useState<OrganizationForm>(defaultForm);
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

  const setField = <K extends keyof OrganizationForm>(
    key: K,
    value: OrganizationForm[K]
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
            ? "Create Organization"
            : isEdit
            ? `Edit Organization | ${initial?.name}`
            : `Organization Details | ${initial?.name}`
        }
        showFooter
        showSave={isView}
        saveLabel={isCreate ? "Create Organization" : "Save Changes"}
        saveIcon={isCreate ? <PlusIcon /> : <SaveIcon />}
        onSave={handleSave}
      >
        <div className="flex flex-col gap-4">
          {/* Row 1 */}
          <div className="flex gap-4">
            <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Name:</label>
                <Input
                        value={form.name}
                        onChange={(e) => setField("name", e.target.value)}
                        placeholder="e.g. ABC Manufacturing"
                        disabled={isView}
                    />
            </div>

            <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Name:</label>
                <Input
                        value={form.name}
                        onChange={(e) => setField("name", e.target.value)}
                        placeholder="e.g. ABC Manufacturing"
                        disabled={isView}
                    />
            </div>

            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Plan</label>
              <Select
                value={form.plan}
                onChange={(e) => setField("plan", e.target.value)}
                disabled={isView}
                options={[
                  { value: "Starter", label: "Starter" },
                  { value: "Professional", label: "Professional" },
                  { value: "Enterprise", label: "Enterprise" },
                ]}
              />
            </div>
          </div>

          {/* Row 2 */}
          <div className="flex gap-4">
            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">
                Organization Admin Email
              </label>
              <Input
                type="email"
                value={form.adminEmail}
                onChange={(e) => setField("adminEmail", e.target.value)}
                placeholder="admin@company.com"
                disabled={isView}
              />
            </div>

            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Max Users</label>
              <Input
                type="number"
                value={form.maxUsers}
                onChange={(e) =>
                  setField("maxUsers", Number(e.target.value))
                }
                disabled={isView}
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
                  setField("status", e.target.value as "Active" | "Suspended")
                }
                disabled={isView}
                options={[
                  { value: "Active", label: "Active" },
                  { value: "Suspended", label: "Suspended" },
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
