// app/super-admin/roles/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlusIcon, EyeIcon, Edit2Icon, Trash2Icon, Shield } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import RoleModal from "../components/ui/RoleModal";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { Loader } from "app/components/ui/views/Loader";
import { superAdminService, type RoleListDto } from "app/lib/services/super-admin.service";
import { useAuth } from "app/context/AuthContext";
import { ApiError } from "app/lib/apiClient";
import { getWeeklyChangeCount } from "app/lib/utils/timeAgo";

const RolesListPage: React.FC = () => {
  const { push } = useToast();
  const { auth } = useAuth();
  const token = auth?.token;

  const [roles, setRoles] = useState<RoleListDto[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof RoleListDto>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  /* =========================
Modal State
========================= */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "view" | "edit">("view");
  const [selectedRoleId, setSelectedRoleId] = useState<string | undefined>();

  /* =========================
Delete Confirmation
========================= */
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleListDto | null>(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /* =========================
Fetch Roles
========================= */
  const fetchRoles = async () => {
    if (!token) return;

    try {
      setLoadingRoles(true);
      setRolesError(null);

      const data = await superAdminService.getRoles(token);
      setRoles(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e instanceof ApiError) {
        setRolesError(`${e.message} (status ${e.status})`);
        
        if (e.status === 401) {
          push({ 
            type: "error", 
            message: "Your session has expired. Please log in again." 
          });
        }
      } else {
        setRolesError("Failed to load roles");
      }
    } finally {
      setLoadingRoles(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    void fetchRoles();
  }, [token]);

  /* =========================
Modal Handlers
========================= */
  const openCreate = () => {
    setSelectedRoleId(undefined);
    setModalMode("create");
    setModalOpen(true);
  };

  const openView = (role: RoleListDto) => {
    setSelectedRoleId(role.id);
    setModalMode("view");
    setModalOpen(true);
  };

  const openEdit = (role: RoleListDto) => {
    setSelectedRoleId(role.id);
    setModalMode("edit");
    setModalOpen(true);
  };

  const handleModalSuccess = () => {
    void fetchRoles();
  };

  /* =========================
Delete Handlers
========================= */
  const handleDeleteClick = (role: RoleListDto) => {
    setRoleToDelete(role);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!token || !roleToDelete) return;

    setDeleting(true);
    try {
      await superAdminService.deleteRole(roleToDelete.id, token);
      push({ type: "success", message: `Role "${roleToDelete.name}" deleted successfully` });
      await fetchRoles();
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      } else {
        push({ type: "error", message: "Failed to delete role" });
      }
    } finally {
      setDeleting(false);
      setDeleteConfirmOpen(false);
      setRoleToDelete(null);
    }
  };

  /* =========================
Bulk Delete
========================= */
  const handleBulkDelete = async () => {
    if (!token || selectedIds.size === 0) return;
    setBulkDeleteConfirmOpen(true);
  };

  const handleConfirmBulkDelete = async () => {
    if (!token) return;

    setDeleting(true);
    try {
      const deletePromises = Array.from(selectedIds).map(id => 
        superAdminService.deleteRole(id, token)
      );
      
      await Promise.all(deletePromises);
      
      push({ 
        type: "success", 
        message: `${selectedIds.size} role(s) deleted successfully` 
      });
      
      setSelectedIds(new Set());
      await fetchRoles();
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      } else {
        push({ type: "error", message: "Failed to delete roles" });
      }
    } finally {
      setDeleting(false);
      setBulkDeleteConfirmOpen(false);
    }
  };

  /* =========================
Import/Export
========================= */
  const handleImport = () => {
    push({ type: "info", message: "Import not yet implemented" });
  };

  const handleExport = () => {
    push({ type: "info", message: "Export not yet implemented" });
  };

  /* =========================
Filtering + Sorting
========================= */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    
    const f = roles.filter((r) => {
      const name = (r.name || "").toLowerCase();
      const category = (r.roleCategory || "").toLowerCase();
      return name.includes(q) || category.includes(q);
    });

    return [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "");
      const bVal = String(b[sortKey] ?? "");
      return sortDir === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });
  }, [roles, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filtered.map((r) => r.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  /* =========================
KPI Calculations
========================= */
  const totalRoles = roles.length;
  const activeRoles = roles.filter((r) => r.isActive).length;
  const inactiveRoles = roles.filter((r) => !r.isActive).length;
  const systemRoles = roles.filter((r) => r.isSystemRole).length;

  const recentTotal = getWeeklyChangeCount(roles, 'createdAt');
  const recentActive = getWeeklyChangeCount(
    roles.filter((r) => r.isActive),
    'createdAt'
  );
  const recentInactive = getWeeklyChangeCount(
    roles.filter((r) => !r.isActive),
    'createdAt'
  );
  const recentSystem = getWeeklyChangeCount(
    roles.filter((r) => r.isSystemRole),
    'createdAt'
  );

  if (loadingRoles && roles.length === 0) {
    return (
      <SuperAdminLayout
        navbarTitle="Roles"
        navbarButtonText="Create Role"
        navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
        navbarButtonClick={openCreate}
        apiUrl="/api/admin/Roles"
      >
        <Loader />
      </SuperAdminLayout>
    );
  }

  return (
    <SuperAdminLayout
      navbarTitle="Roles"
      navbarButtonText="Create Role"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
      apiUrl="/api/admin/Roles"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total Roles"
          icon={<Shield className="w-5 h-5" />}
          mainValue={totalRoles}
          status={rolesError ? "error" : "success"}
          statusText="Status"
          trendText={`+${recentTotal} since last week`}
          trendDirection="up"
        />

        <KPICard
          title="Active Roles"
          icon={<Shield className="w-5 h-5" />}
          mainValue={activeRoles}
          status="success"
          statusText="Status"
          trendText={`+${recentActive} since last week`}
          trendDirection="up"
        />

        <KPICard
          title="Inactive Roles"
          icon={<Shield className="w-5 h-5" />}
          mainValue={inactiveRoles}
          status="error"
          statusText="Action required"
          trendText={`+${recentInactive} since last week`}
          trendDirection="up"
        />

        <KPICard
          title="System Roles"
          icon={<Shield className="w-5 h-5" />}
          mainValue={systemRoles}
          status="success"
          statusText="Built-in roles"
          trendText={`+${recentSystem} since last week`}
          trendDirection="up"
        />
      </div>

      <div className="flex flex-col w-full gap-6 mt-6">
        <div className="px-1">
          <SubNav
            title="Roles"
            search={search}
            onSearch={setSearch}
            deleteDisabled={selectedIds.size === 0}
            onDelete={handleBulkDelete}
            onImport={handleImport}
            onExport={handleExport}
            onSort={(key, dir) => {
              setSortKey(key as keyof RoleListDto);
              setSortDir(dir);
            }}
            sortOptions={[
              { key: "name", label: "Role Name" },
              { key: "roleCategory", label: "Organization" },
              { key: "isActive", label: "Status" },
              { key: "createdAt", label: "Created Date" },
            ]}
            selectedCount={selectedIds.size}
          />
        </div>

        {rolesError && (
          <div className="px-1 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{rolesError}</p>
          </div>
        )}

        <InfiniteScroll
          dataLength={filtered.length}
          next={() => {}}
          hasMore={false}
          loader={<p className="p-4 text-center">Loading...</p>}
          scrollableTarget="roles-scrollable"
        >
          <div
            id="roles-scrollable"
            className="max-h-[calc(100vh-300px)] overflow-y-auto bg-white border rounded-2xl"
          >
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[#00104c] text-white">
                <tr>
                  <th className="w-10 p-3">
                    <input
                      type="checkbox"
                      checked={
                        filtered.length > 0 &&
                        selectedIds.size === filtered.length
                      }
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                    />
                  </th>
                  <th className="p-3 text-left">Role Name</th>
                  <th className="p-3 text-left">Organization</th>
                  <th className="p-3 text-left">Created</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="w-40 p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
                      No roles found
                    </td>
                  </tr>
                ) : (
                  filtered.map((role) => (
                    <tr key={role.id} className="border-b hover:bg-gray-50">
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(role.id)}
                          onChange={() => toggleSelect(role.id)}
                          disabled={role.isSystemRole} // Can't delete system roles
                        />
                      </td>
                      <td className="p-2 font-medium">{role.name}</td>
                      <td className="p-2">{role.roleCategory || "—"}</td>
                      <td className="p-2">
                        {role.createdAt
                          ? new Date(role.createdAt).toLocaleDateString("en-US", {
                              day: "2-digit",
                              month: "short",
                              year: "2-digit",
                            })
                          : "—"}
                      </td>
                      <td className="p-2">
                        <StatusBadge isActive={role.isActive} />
                      </td>
                      <td className="p-2">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => openView(role)}
                            title="View Details"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => openEdit(role)}
                            disabled={role.isSystemRole}
                            title={role.isSystemRole ? "System roles cannot be edited" : "Edit Role"}
                          >
                            <Edit2Icon className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleDeleteClick(role)}
                            disabled={role.isSystemRole}
                            className={!role.isSystemRole ? "text-red-600 hover:text-red-700" : ""}
                            title={role.isSystemRole ? "System roles cannot be deleted" : "Delete Role"}
                          >
                            <Trash2Icon className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </InfiniteScroll>
      </div>

      {/* Role Modal */}
      {modalOpen && (
        <RoleModal
          open={modalOpen}
          mode={modalMode}
          roleId={selectedRoleId}
          onClose={() => setModalOpen(false)}
          onSuccess={handleModalSuccess}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteConfirmOpen}
        title="Delete Role"
        message={`Are you sure you want to delete "${roleToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setRoleToDelete(null);
        }}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
      />

      {/* Bulk Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={bulkDeleteConfirmOpen}
        title="Delete Multiple Roles"
        message={`Are you sure you want to delete ${selectedIds.size} role(s)? This action cannot be undone.`}
        onConfirm={handleConfirmBulkDelete}
        onCancel={() => setBulkDeleteConfirmOpen(false)}
        confirmLabel="Delete All"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
      />
    </SuperAdminLayout>
  );
};

export default RolesListPage;

/* =========================
Status Badge
========================= */
function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "bg-green-100 text-green-800"
          : "bg-red-100 text-red-800"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}