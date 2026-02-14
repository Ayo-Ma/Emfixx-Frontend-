/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/super-admin/components/ui/OrganizationModal.tsx
"use client";

import React, { useEffect, useState } from "react";
import isEqual from "lodash/isEqual";
import { Modal, Input, Select, Button } from "app/components/ui";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import {
  PlusIcon,
  SaveIcon,
  Trash2,
  ChevronRight,
  ChevronDown,
  Upload,
  X,
} from "lucide-react";

/* =========================
Types
========================= */
export type Department = {
  name: string;
  roles: string[];
  children?: string[]; // Changed from Department[] to string[]
};

export type OrganizationForm = {
  id?: string;
  organizationName: string;
  address: string;
  phone: string;
  industry: string;
  plan: string;
  status: "Active" | "Suspended" | "Pending";
  adminEmail: string;
  maxUsers: number;
  defaultLanguage: string;
  country: string;
  state: string;
  city: string;
  departments: Department[];
  logo?: string | File;
  logoUrl?: string;
};

const defaultForm: OrganizationForm = {
  organizationName: "",
  address: "",
  phone: "",
  industry: "Manufacturing",
  plan: "Starter",
  status: "Pending",
  adminEmail: "",
  maxUsers: 5,
  defaultLanguage: "en",
  country: "",
  state: "",
  city: "",
  departments: [],
  logoUrl: "",
};

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: OrganizationForm;
  loading?: boolean;
  onClose: () => void;
  onSave?: (payload: OrganizationForm) => Promise<void> | void;
  onDelete?: (id: string) => Promise<void> | void;
  onSuspend?: (id: string) => Promise<void> | void;
};

export function Loader2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-10 h-10 animate-spin text-gray-400"
      {...props}
    ></svg>
  );
}

type FormErrors = Partial<Record<keyof OrganizationForm, string>>;

/* =========================
Component
========================= */
export const OrganizationModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  loading = false,
  onClose,
  onSave,
  onDelete,
  onSuspend,
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const [form, setForm] = useState<OrganizationForm>(defaultForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmSuspend, setConfirmSuspend] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [expandedDepts, setExpandedDepts] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>("");

  /* =========================
Init / Reset
========================= */
  useEffect(() => {
    if (!open) return;

    if (initial) {
      setForm({ ...defaultForm, ...initial });
      setLogoPreview(initial.logoUrl || "");
    } else {
      setForm(defaultForm);
      setLogoPreview("");
    }

    setErrors({});
    setIsSaving(false);
  }, [open, initial]);

  const setField = <K extends keyof OrganizationForm>(
    key: K,
    value: OrganizationForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  /* =========================
Logo Upload
========================= */
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setField("logo", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setField("logo", undefined);
    setField("logoUrl", "");
    setLogoPreview("");
  };

  /* =========================
Department Management
========================= */
  const addDepartment = () => {
    setForm((prev) => ({
      ...prev,
      departments: [
        ...prev.departments,
        {
          name: `Department ${prev.departments.length + 1}`,
          roles: [],
          children: [],
        },
      ],
    }));
  };

  const updateDepartment = (index: number, name: string) => {
    setForm((prev) => {
      const updated = [...prev.departments];
      updated[index] = { ...updated[index], name };
      return { ...prev, departments: updated };
    });
  };

  const addRoleToDepartment = (deptIndex: number, role: string) => {
    if (!role) return;
    setForm((prev) => {
      const updated = [...prev.departments];
      if (!updated[deptIndex].roles.includes(role)) {
        updated[deptIndex].roles.push(role);
      }
      return { ...prev, departments: updated };
    });
  };

  const removeRoleFromDepartment = (deptIndex: number, roleIndex: number) => {
    setForm((prev) => {
      const updated = [...prev.departments];
      updated[deptIndex].roles.splice(roleIndex, 1);
      return { ...prev, departments: updated };
    });
  };

  const addChildDepartment = (deptIndex: number, childName: string) => {
    if (!childName) return;
    setForm((prev) => {
      const updated = [...prev.departments];
      if (!updated[deptIndex].children) {
        updated[deptIndex].children = [];
      }
      if (!updated[deptIndex].children?.includes(childName)) {
        updated[deptIndex].children?.push(childName);
      }
      return { ...prev, departments: updated };
    });
  };

  const removeChildDepartment = (deptIndex: number, childIndex: number) => {
    setForm((prev) => {
      const updated = [...prev.departments];
      updated[deptIndex].children?.splice(childIndex, 1);
      return { ...prev, departments: updated };
    });
  };

  const removeDepartment = (index: number) => {
    setForm((prev) => ({
      ...prev,
      departments: prev.departments.filter((_, i) => i !== index),
    }));
  };

  const toggleDepartment = (name: string) => {
    setExpandedDepts((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  /* =========================
Validation
========================= */
  const validate = () => {
    const next: FormErrors = {};

    if (!form.organizationName.trim())
      next.organizationName = "Organization name is required";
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
Close Handling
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
Save with Confirmation
========================= */
  const handleSaveClick = () => {
    if (isView) return;
    if (!validate()) return;
    setConfirmSave(true);
  };

  const handleConfirmSave = async () => {
    setConfirmSave(false);
    setIsSaving(true);
    try {
      await onSave?.(form);
      onClose();
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setIsSaving(false);
    }
  };

  /* =========================
Delete/Suspend
========================= */
  const handleDelete = async () => {
    if (form.id) {
      await onDelete?.(form.id);
      setConfirmDelete(false);
      onClose();
    }
  };

  const handleSuspend = async () => {
    if (form.id) {
      await onSuspend?.(form.id);
      setConfirmSuspend(false);
      if (initial) setForm({ ...form, status: "Suspended" });
    }
  };

  const industryOptions = [
    { value: "Manufacturing", label: "Manufacturing" },
    { value: "Oil & Gas", label: "Oil & Gas" },
    { value: "Healthcare", label: "Healthcare" },
    { value: "Transportation", label: "Transportation" },
    { value: "Energy", label: "Energy" },
    { value: "Construction", label: "Construction" },
  ];

  const languageOptions = [
    { value: "en", label: "English" },
    { value: "es", label: "Spanish" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "zh", label: "Chinese" },
    { value: "ar", label: "Arabic" },
  ];

  const planOptions = [
    { value: "Starter", label: "Starter" },
    { value: "Professional", label: "Professional" },
    { value: "Enterprise", label: "Enterprise" },
  ];

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Suspended", label: "Suspended" },
    { value: "Pending", label: "Pending" },
  ];

  const availableRoles = [
    "Supervisor",
    "Electrical",
    "Mechanical",
    "Procurement",
    "Maintenance Planner",
    "Store Keeper",
  ];

  if (!open) return null;

  return (
    <>
      <Modal
        isOpen={open}
        onClose={handleModalClose}
        size="xxl" // Changed to xxl for larger modal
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
        onSave={handleSaveClick}
        saveDisabled={isSaving}
      >
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 />
          </div>
        ) : (
          <div className="flex flex-col gap-8 max-h-[70vh] overflow-y-auto p-6">
            {/* Logo Upload Section - Matches Design */}
            <div className="flex items-start gap-8 border-b pb-6">
              <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                {logoPreview ? (
                  <div className="relative w-full h-full">
                    <img
                      src={logoPreview}
                      alt="Organization logo"
                      className="w-full h-full object-cover"
                    />
                    {!isView && (
                      <button
                        onClick={removeLogo}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-4">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <span className="text-xs text-gray-500">Upload Logo</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                {!isView && (
                  <>
                    <input
                      type="file"
                      id="logo-upload"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                    <label
                      htmlFor="logo-upload"
                     
                      className="inline-flex items-center gap-2 px-4 py-4 bg-[#00104c] text-white rounded-lg hover:bg-[#00104c]/90 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      Choose Logo
                    </label>
                    <p className="text-xs text-gray-500 mt-2">
                      Recommended: 200x200px, PNG or JPG, max 2MB
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Basic Information - Grid with better spacing */}
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Organization Name *
                </label>
                <Input
                  value={form.organizationName}
                  onChange={(e) => setField("organizationName", e.target.value)}
                  placeholder="e.g. ABC Manufacturing"
                  disabled={isView || isSaving}
                  error={errors.organizationName}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Status
                </label>
                <Select
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value as any)}
                  disabled={isView || isSaving}
                  options={statusOptions}
                  className="h-11 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Industry Type
                </label>
                <Select
                  value={form.industry}
                  onChange={(e) => setField("industry", e.target.value)}
                  disabled={isView || isSaving}
                  options={industryOptions}
                  className="h-11 rounded-lg"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Email *
                </label>
                <Input
                  type="email"
                  value={form.adminEmail}
                  onChange={(e) => setField("adminEmail", e.target.value)}
                  placeholder="admin@company.com"
                  disabled={isView || isSaving}
                  error={errors.adminEmail}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Subscription Plan
                </label>
                <Select
                  value={form.plan}
                  onChange={(e) => setField("plan", e.target.value)}
                  disabled={isView || isSaving}
                  options={planOptions}
                  className="h-11 rounded-lg"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Default Language
                </label>
                <Select
                  value={form.defaultLanguage}
                  onChange={(e) => setField("defaultLanguage", e.target.value)}
                  disabled={isView || isSaving}
                  options={languageOptions}
                  className="h-11 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Max Active Users
                </label>
                <Input
                  type="number"
                  value={form.maxUsers}
                  onChange={(e) => setField("maxUsers", Number(e.target.value))}
                  disabled={isView || isSaving}
                  error={errors.maxUsers}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Phone
                </label>
                <Input
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="e.g. +234 123 456 7890"
                  disabled={isView || isSaving}
                  error={errors.phone}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Address Section */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Address
              </h3>

              <div className="flex flex-col gap-2 mb-4">
                <label className="text-sm font-semibold text-gray-700">
                  Street Address
                </label>
                <Input
                  value={form.address}
                  onChange={(e) => setField("address", e.target.value)}
                  placeholder="Street Address"
                  disabled={isView || isSaving}
                  error={errors.address}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">
                    State
                  </label>
                  <Input
                    value={form.state}
                    onChange={(e) => setField("state", e.target.value)}
                    placeholder="Select State"
                    disabled={isView || isSaving}
                    className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">
                    City
                  </label>
                  <Input
                    value={form.city}
                    onChange={(e) => setField("city", e.target.value)}
                    placeholder="City"
                    disabled={isView || isSaving}
                    className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-4">
                <label className="text-sm font-semibold text-gray-700">
                  Country
                </label>
                <Input
                  value={form.country}
                  onChange={(e) => setField("country", e.target.value)}
                  placeholder="Select Country"
                  disabled={isView || isSaving}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Departments Section - Exactly like Design */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Departments & Roles
                </h3>
                {!isView && !isSaving && (
                  <button
                    type="button"
                    onClick={addDepartment}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Add Department
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {form.departments.map((dept, deptIndex) => (
                  <div
                    key={deptIndex}
                    className="border rounded-lg p-4 bg-gray-50"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <button
                        onClick={() => toggleDepartment(dept.name)}
                        className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        {expandedDepts.has(dept.name) ? (
                          <ChevronDown className="w-5 h-5 text-gray-600" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-gray-600" />
                        )}
                      </button>

                      {!isView && !isSaving ? (
                        <Input
                          value={dept.name}
                          onChange={(e) =>
                            updateDepartment(deptIndex, e.target.value)
                          }
                          className="flex-1 h-10 px-3 rounded-lg border-gray-300"
                          placeholder="Department name"
                        />
                      ) : (
                        <span className="font-medium text-gray-800">
                          {dept.name}
                        </span>
                      )}

                      {!isView && !isSaving && (
                        <button
                          onClick={() => removeDepartment(deptIndex)}
                          className="p-1.5 hover:bg-red-100 rounded-lg text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {expandedDepts.has(dept.name) && (
                      <div className="ml-8 space-y-4">
                        {/* Roles Section */}
                        <div>
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Roles:
                          </label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {dept.roles.map((role, roleIndex) => (
                              <span
                                key={roleIndex}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border rounded-lg text-sm"
                              >
                                {role}
                                {!isView && !isSaving && (
                                  <button
                                    onClick={() =>
                                      removeRoleFromDepartment(
                                        deptIndex,
                                        roleIndex,
                                      )
                                    }
                                    className="hover:text-red-600 ml-1"
                                  >
                                    ×
                                  </button>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Add Role Dropdown */}
                        {!isView && !isSaving && (
                          <Select
                            value=""
                            onChange={(e) =>
                              addRoleToDepartment(deptIndex, e.target.value)
                            }
                            options={[
                              { value: "", label: "Add role..." },
                              ...availableRoles
                                .filter((r) => !dept.roles.includes(r))
                                .map((r) => ({ value: r, label: r })),
                            ]}
                            className="w-64 h-10 rounded-lg"
                          />
                        )}

                        {/* Child Departments */}
                        <div>
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Sub-departments:
                          </label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {dept.children?.map((child, childIndex) => (
                              <span
                                key={childIndex}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg text-sm"
                              >
                                {child}
                                {!isView && !isSaving && (
                                  <button
                                    onClick={() =>
                                      removeChildDepartment(
                                        deptIndex,
                                        childIndex,
                                      )
                                    }
                                    className="hover:text-red-600 ml-1"
                                  >
                                    ×
                                  </button>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Add Child Department */}
                        {!isView && !isSaving && (
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add sub-department..."
                              className="flex-1 h-10 px-3 rounded-lg border-gray-300"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  addChildDepartment(
                                    deptIndex,
                                    e.currentTarget.value,
                                  );
                                  e.currentTarget.value = "";
                                }
                              }}
                            />
                          </div>
                        )}

                        {/* Inherited roles example from design */}
                        {dept.name === "Maintenance Scheduler" && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-xs text-blue-700 font-medium mb-1">
                              Inherited Roles:
                            </p>
                            <div className="text-xs text-blue-600 space-y-1">
                              <div className="ml-2">
                                • Maintenance Planner (Inherit Maintenance
                                Scheduler)
                              </div>
                              <div className="ml-2">
                                • (Inherit Maintenance Scheduler)
                              </div>
                              <div className="ml-2">
                                • (Inherit Maintenance Scheduler)
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {form.departments.length === 0 && (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed">
                    <p className="text-sm text-gray-500">
                      No departments added. Click &quot;Add Department&quot; to
                      create one.
                    </p>
                  </div>
                )}

                <div className="flex gap-3 justify-end mt-4">
                  <Button
                    variant="outline"
                    onClick={handleModalClose}
                    className="px-6 py-2.5 rounded-lg"
                  >
                    Cancel
                  </Button>

                  <Button
                    onClick={() => setConfirmSave(true)}
                    className="px-6 py-2.5  text-white rounded-lg"
                    
                    variant="primary"
                    disabled={isSaving}
                  >
                    {isCreate ? "Create Organization" : "Save Changes"}
                  </Button>
                </div>
              </div>
            </div>

            {/* View Mode Actions */}
            {isView && form.id && (
              <div className="border-t pt-6 flex justify-end gap-3">
                {form.status !== "Suspended" && (
                  <Button
                    variant="outline"
                    onClick={() => setConfirmSuspend(true)}
                    className="px-6 py-2.5 text-yellow-600 border-yellow-600 hover:bg-yellow-50 rounded-lg"
                  >
                    Suspend Organization
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setConfirmDelete(true)}
                  className="px-6 py-2.5 text-red-600 border-red-600 hover:bg-red-50 rounded-lg"
                >
                  Delete Organization
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirmation Dialogs */}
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
        confirmLabel="Discard"
        cancelLabel="Cancel"
        variant="warning"
      />

      <ConfirmationDialog
        open={confirmSave}
        title={isCreate ? "Create Organization" : "Save Changes"}
        message={
          isCreate
            ? "Are you sure you want to create this organization?"
            : `Are you sure you want to save changes to ${initial?.organizationName}?`
        }
        onConfirm={handleConfirmSave}
        onCancel={() => setConfirmSave(false)}
        confirmLabel={isCreate ? "Create" : "Save"}
        cancelLabel="Cancel"
        variant="info"
      />

      <ConfirmationDialog
        open={confirmDelete}
        title="Delete Organization"
        message={`Are you sure you want to delete ${initial?.organizationName}? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />

      <ConfirmationDialog
        open={confirmSuspend}
        title="Suspend Organization"
        message={`Are you sure you want to suspend ${initial?.organizationName}?`}
        onConfirm={handleSuspend}
        onCancel={() => setConfirmSuspend(false)}
        confirmLabel="Suspend"
        cancelLabel="Cancel"
        variant="warning"
      />
    </>
  );
};

export default OrganizationModal;
