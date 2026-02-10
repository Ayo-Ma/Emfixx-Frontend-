"use client";

import React, { useEffect, useMemo, useState } from "react";
import isEqual from "lodash/isEqual";
import { Modal, Input, Select } from "app/components/ui";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { PlusIcon, SaveIcon, EyeIcon } from "lucide-react";

/* =========================
Types
========================= */
export type OrganizationForm = {
  id?: string;
  organizationName: string;
  address: string;
  phone: string;
  plan: string;
  status: "Active" | "Suspended";
  adminEmail: string;
  maxUsers: number;
};

const defaultForm: OrganizationForm = {
  organizationName: "",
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

type FormErrors = Partial<Record<keyof OrganizationForm, string>>;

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
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  /* =========================
Init / Reset
========================= */
  useEffect(() => {
    if (!open) return;

    if (initial) setForm({ ...defaultForm, ...initial });
    else setForm(defaultForm);

    setErrors({});
  }, [open, initial]);

  const setField = <K extends keyof OrganizationForm>(
    key: K,
    value: OrganizationForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  /* =========================
Validation (minimal)
========================= */
  const validate = () => {
    const next: FormErrors = {};

    if (!form.organizationName.trim()) next.organizationName = "Organization name is required";
    if (!form.address.trim()) next.address = "Address is required";
    if (!form.phone.trim()) next.phone = "Phone is required";

    if (!form.adminEmail.trim()) next.adminEmail = "Admin email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.adminEmail))
      next.adminEmail = "Enter a valid email";

    if (!Number.isFinite(form.maxUsers) || form.maxUsers < 1)
      next.maxUsers = "Max users must be at least 1";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /* =========================
Close Handling (Unsaved)
========================= */
  const handleModalClose = () => {
    const base = initial ?? defaultForm;
    const hasChanges = !isEqual(form, base);

    if (hasChanges && !isView) {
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
    if (!validate()) return;

    await onSave?.(form);
    onClose();
  };

  if (!open) return null;

  // small consistent input styles without changing design/colors
  const inputClass =
    "h-11 text-sm"; // keep colors the same; only size
  const labelClass = "text-sm font-bold w-fit";
  const fieldWrap = "flex items-center flex-1 gap-2";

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
            ? `Edit Organization | ${initial?.organizationName ?? ""}`
            : `Organization Details | ${initial?.organizationName ?? ""}`
        }
        showFooter
        showSave={!isView}
        saveLabel={isCreate ? "Create Organization" : "Save Changes"}
        saveIcon={isCreate ? <PlusIcon /> : <SaveIcon />}
        onSave={handleSave}
      >
        <div className="flex flex-col gap-4">
          {/* Row 1 */}
          <div className="flex gap-4">
            <div className={fieldWrap}>
              <label className={labelClass}>Name:</label>
              <Input
                value={form.organizationName}
                onChange={(e) => setField("organizationName", e.target.value)}
                placeholder="e.g. ABC Manufacturing"
                disabled={isView}
                className={inputClass}
                error={errors.organizationName}
              />
            </div>

            <div className={fieldWrap}>
              <label className={labelClass}>Phone:</label>
              <Input
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="e.g. +234..."
                disabled={isView}
                className={inputClass}
                error={errors.phone}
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
              <label className="text-sm font-semibold">Address</label>
              <Input
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
                placeholder="e.g. 12 Example Street, Lagos"
                disabled={isView}
                className={inputClass}
                error={errors.address}
              />
            </div>
          </div>

          {/* Row 3 */}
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
                className={inputClass}
                error={errors.adminEmail}
              />
            </div>

            <div className="flex flex-col w-full gap-1">
              <label className="text-sm font-semibold">Max Users</label>
              <Input
                type="number"
                value={form.maxUsers}
                onChange={(e) => setField("maxUsers", Number(e.target.value))}
                disabled={isView}
                className={inputClass}
                error={errors.maxUsers}
              />
            </div>
          </div>

          {/* Row 4 */}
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
