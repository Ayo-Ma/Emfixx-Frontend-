/* eslint-disable @typescript-eslint/no-explicit-any */
// app/super-admin/components/ui/RoleModal.tsx
"use client";

import React, { useEffect, useState } from "react";
import isEqual from "lodash/isEqual";
import { Modal, Input, Select, Button } from "app/components/ui";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { SaveIcon, X, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import { useAuth } from "app/context/AuthContext";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { superAdminService, type RoleDetailDto, type OrganizationDto } from "app/lib/services/super-admin.service";
import { ApiError } from "app/lib/apiClient";

/* =========================
Types
========================= */
export type RoleForm = {
  id?: string;
  name: string;
  organizationId: string;
  organizationName?: string;
  roleCategory: string;
  description: string;
  permissions: Record<string, string[]>; // Grouped permissions
  departmentId?: string;
  isActive: boolean;
};

const defaultForm: RoleForm = {
  name: "",
  organizationId: "",
  roleCategory: "Custom",
  description: "",
  permissions: {},
  isActive: true,
};

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  roleId?: string;
  onClose: () => void;
  onSuccess?: () => void;
};

type FormErrors = Partial<Record<keyof RoleForm, string>>;

// Permission groups as shown in the design
const PERMISSION_GROUPS = {
  "Asset Management": [
    "View Assets",
    "Create Assets",
    "Update Assets",
    "Delete Assets",
  ],
  "Work Orders": [
    "View WO",
    "Create WO",
    "Update WO",
    "Approve WO",
    "Close WO",
  ],
  "Preventive Maintenance": [
    "View PM Plans",
    "Create PM Plans",
    "Update PM Plans",
  ],
  "Inventory & Spares": [
    "View Inventory",
    "Issue Spare Parts",
    "Receive Spare Parts",
  ],
  "Procurement": [
    "View PR / PO",
    "Create PR / PO",
    "Approve PR / PO",
  ],
  "Administration": [
    "View Users",
    "Create Users",
    "Update Users",
    "View Reports",
    "View Audit Logs",
  ],
  "System Configuration": [
    "Configure Workflows",
  ],
};

/* =========================
Component
========================= */
export const RoleModal: React.FC<Props> = ({
  open,
  mode,
  roleId,
  onClose,
  onSuccess,
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { push } = useToast();
  const { auth } = useAuth();
  const token = auth?.token;

  const [form, setForm] = useState<RoleForm>(defaultForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [organizations, setOrganizations] = useState<OrganizationDto[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(Object.keys(PERMISSION_GROUPS)));


console.log("🔑 RoleModal - Auth state:", { 
  hasToken: !!token, 
  tokenLength: token?.length,
  mode,
  roleId 
});

  /* =========================
Load Organizations
========================= */
  useEffect(() => {
    if (!open || !token) return;

    const loadOrganizations = async () => {
      setLoadingOrgs(true);
      try {
        const orgs = await superAdminService.getOrganizations(token);
        setOrganizations(orgs);
      } catch (error) {
        console.error("Failed to load organizations:", error);
      } finally {
        setLoadingOrgs(false);
      }
    };

    loadOrganizations();
  }, [open, token]);

  /* =========================
Load Role Data (for edit/view)
========================= */
  useEffect(() => {
    if (!open || !roleId || isCreate || !token) {
      if (!roleId && !isCreate) {
        setForm(defaultForm);
      }
      return;
    }

    const loadRole = async () => {
      setLoading(true);
      try {
        const role = await superAdminService.getRole(roleId, token);
        
        // Parse permissions string into grouped object
        const permissions = parsePermissionsToGroups(role.permissions || "");
        
        setForm({
          id: role.id,
          name: role.name || "",
          organizationId: role.organizationId || "",
          roleCategory: role.roleCategory || "Custom",
          description: role.description || "",
          permissions,
          departmentId: role.departmentId,
          isActive: role.isActive,
        });
      } catch (error) {
        console.error("Failed to load role:", error);
        push({
          type: "error",
          message: error instanceof ApiError ? error.message : "Failed to load role details",
        });
        onClose();
      } finally {
        setLoading(false);
      }
    };

    loadRole();
  }, [open, roleId, isCreate, token, push, onClose]);

  /* =========================
Helper: Parse permissions string to groups
========================= */
  const parsePermissionsToGroups = (permissionsStr: string): Record<string, string[]> => {
    const permissions = permissionsStr.split(',').map(p => p.trim()).filter(Boolean);
    const grouped: Record<string, string[]> = {};
    
    // Initialize all groups
    Object.keys(PERMISSION_GROUPS).forEach(group => {
      grouped[group] = [];
    });

    // Match permissions to groups
    permissions.forEach(perm => {
      for (const [group, groupPerms] of Object.entries(PERMISSION_GROUPS)) {
        if (groupPerms.includes(perm)) {
          grouped[group].push(perm);
          break;
        }
      }
    });

    return grouped;
  };

  /* =========================
Helper: Convert grouped permissions to string
========================= */
  const groupsToPermissionsString = (permissions: Record<string, string[]>): string => {
    return Object.values(permissions).flat().join(', ');
  };

  /* =========================
Form Field Handlers
========================= */
  const setField = <K extends keyof RoleForm>(
    key: K,
    value: RoleForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const togglePermission = (group: string, permission: string) => {
    setForm((prev) => {
      const updatedPermissions = { ...prev.permissions };
      if (!updatedPermissions[group]) {
        updatedPermissions[group] = [];
      }

      if (updatedPermissions[group].includes(permission)) {
        updatedPermissions[group] = updatedPermissions[group].filter(p => p !== permission);
      } else {
        updatedPermissions[group] = [...updatedPermissions[group], permission];
      }

      return { ...prev, permissions: updatedPermissions };
    });
  };

  const toggleGroup = (group: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  const selectAllInGroup = (group: string, permissions: string[]) => {
    setForm((prev) => {
      const updatedPermissions = { ...prev.permissions };
      updatedPermissions[group] = [...permissions];
      return { ...prev, permissions: updatedPermissions };
    });
  };

  const clearGroup = (group: string) => {
    setForm((prev) => {
      const updatedPermissions = { ...prev.permissions };
      updatedPermissions[group] = [];
      return { ...prev, permissions: updatedPermissions };
    });
  };

  /* =========================
Validation
========================= */
  const validate = () => {
    const next: FormErrors = {};

    if (!form.name.trim()) {
      next.name = "Role name is required";
    }
    if (!form.organizationId) {
      next.organizationId = "Organization is required";
    }
    if (!form.roleCategory) {
      next.roleCategory = "Category is required";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /* =========================
Close Handling
========================= */
  const handleModalClose = () => {
    const hasChanges = !isEqual(form, defaultForm);

    if (hasChanges && !isView && !saving) {
      setConfirmClose(true);
      setPendingClose(true);
      return;
    }

    onClose();
  };

  /* =========================
Save Role
========================= */
  const handleSaveClick = () => {
    if (isView) return;
    if (!validate()) return;
    setConfirmSave(true);
  };

 const handleConfirmSave = async () => {
  if (!token) {
    push({ type: "error", message: "You are not authenticated" });
    return;
  }

  setConfirmSave(false);
  setSaving(true);

  try {
    const permissionsString = groupsToPermissionsString(form.permissions);

    if (isCreate) {
      await superAdminService.createRole(
        {
          name: form.name,
          roleCategory: form.roleCategory,
          description: form.description,
          permissions: permissionsString,
          organizationId: form.organizationId,
          departmentId: form.departmentId,
          isActive: form.isActive,
        },
        token
      );
      push({ type: "success", message: "Role created successfully" });
    } else if (isEdit && form.id) {
      await superAdminService.updateRole(
        form.id,
        {
          name: form.name,
          roleCategory: form.roleCategory,
          description: form.description,
          permissions: permissionsString,
          departmentId: form.departmentId,
          isActive: form.isActive,
        },
        token
      );
      push({ type: "success", message: "Role updated successfully" });
    }

    onSuccess?.();
    // Call onClose directly instead of going through handleModalClose
    onClose(); 
  } catch (error) {
    console.error("Failed to save role:", error);
    push({
      type: "error",
      message: error instanceof ApiError ? error.message : "Failed to save role",
    });
  } finally {
    setSaving(false);
  }
};

  const categoryOptions = [
    { value: "Custom", label: "Custom" },
    { value: "System", label: "System" },
    { value: "Department", label: "Department" },
  ];

  const statusOptions = [
    { value: "true", label: "Active" },
    { value: "false", label: "Inactive" },
  ];

  if (!open) return null;

  return (
    <>
      <Modal
        isOpen={open}
        onClose={handleModalClose}
        size="xxl"
        title={
          isCreate
            ? "Create a Role"
            : isEdit
              ? `Edit Role | ${form.name}`
              : `Role Details | ${form.name}`
        }
        showFooter 
        showSave={!isView}
        saveLabel={isCreate ? "Create Role" : "Save Changes"}
        saveIcon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <SaveIcon />}
        onSave={handleSaveClick}
        saveDisabled={saving || loading}
      >
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="flex flex-col gap-6 max-h-[70vh] overflow-y-auto p-6">
            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Role Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="e.g. System Administrator"
                  disabled={isView || saving}
                  error={errors.name}
                  className="h-11 px-4 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Organization <span className="text-red-500">*</span>
                </label>
                <Select
                  value={form.organizationId}
                  onChange={(e) => setField("organizationId", e.target.value)}
                  disabled={isView || saving || loadingOrgs}
                  options={[
                    { value: "", label: "Select Organization" },
                    ...organizations.map(org => ({
                      value: org.id,
                      label: org.organizationName,
                    })),
                  ]}
                  className="h-11 rounded-lg"
                  error={errors.organizationId}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Status <span className="text-red-500">*</span>
                </label>
                <Select
                  value={form.isActive ? "true" : "false"}
                  onChange={(e) => setField("isActive", e.target.value === "true")}
                  disabled={isView || saving}
                  options={statusOptions}
                  className="h-11 rounded-lg"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Category <span className="text-red-500">*</span>
                </label>
                <Select
                  value={form.roleCategory}
                  onChange={(e) => setField("roleCategory", e.target.value)}
                  disabled={isView || saving}
                  options={categoryOptions}
                  className="h-11 rounded-lg"
                  error={errors.roleCategory}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Enter role description..."
                disabled={isView || saving}
                rows={3}
                className="w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
              />
            </div>

            {/* Permissions Section - Matches Design Exactly */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Permissions
              </h3>

              <div className="space-y-4">
                {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                  <div key={group} className="border rounded-lg overflow-hidden">
                    <div
                      className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100"
                      onClick={() => toggleGroup(group)}
                    >
                      <div className="flex items-center gap-2">
                        {expandedGroups.has(group) ? (
                          <ChevronDown className="w-5 h-5 text-gray-600" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-gray-600" />
                        )}
                        <span className="font-medium text-gray-800">{group}</span>
                      </div>
                      {!isView && !saving && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectAllInGroup(group, permissions);
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1"
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearGroup(group);
                            }}
                            className="text-xs text-gray-600 hover:text-gray-800 px-2 py-1"
                          >
                            Clear
                          </button>
                        </div>
                      )}
                    </div>

                    {expandedGroups.has(group) && (
                      <div className="p-4 bg-white border-t">
                        <div className="grid grid-cols-2 gap-3">
                          {permissions.map((permission) => {
                            const isSelected = form.permissions[group]?.includes(permission) || false;
                            return (
                              <label
                                key={permission}
                                className={`flex items-center gap-3 p-2 rounded-lg border ${
                                  isSelected 
                                    ? 'border-blue-500 bg-blue-50' 
                                    : 'border-gray-200 hover:bg-gray-50'
                                } ${isView ? 'cursor-default' : 'cursor-pointer'}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => togglePermission(group, permission)}
                                  disabled={isView || saving}
                                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                />
                                <span className={`text-sm ${isSelected ? 'text-blue-700 font-medium' : 'text-gray-700'}`}>
                                  {permission}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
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
        title={isCreate ? "Create Role" : "Save Changes"}
        message={
          isCreate
            ? "Are you sure you want to create this role?"
            : `Are you sure you want to save changes to ${form.name}?`
        }
        onConfirm={handleConfirmSave}
        onCancel={() => setConfirmSave(false)}
        confirmLabel={isCreate ? "Create" : "Save"}
        cancelLabel="Cancel"
        variant="info"
      />
    </>
  );
};

export default RoleModal;