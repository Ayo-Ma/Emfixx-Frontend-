/* eslint-disable @typescript-eslint/no-explicit-any */
// app/lib/services/super-admin.service.ts
import { apiFetch } from "../apiClient";

/* ==========================================
   TYPES (matching backend Swagger exactly)
   ========================================== */

export type DepartmentInput = {
  name: string;
  roles: string[];
  children?: string[];
};

export type OrganizationDto = {
  id: string;
  organizationName: string;
  phone: string;
  email: string;
  industry: string;
  subscriptionPlan: string;
  maxActiveUsers: number;
  logoUrl?: string;
  status: string;
  createdAt: string;
};



export type OrganizationDetailDto = {
  id: string;
  organizationName: string;
  address: string;
  email: string;
  phone: string;
  industry: string;
  subscriptionPlan: string;
  defaultLanguage: string;
  country: string;
  state: string;
  city: string;
  street: string;
  maxActiveUsers: number;
  logoUrl?: string;
  currency: string;
  maxAssetHierarchyDepth: number;
  inheritShutdownFlag: boolean;
  inheritCriticality: boolean;
  inheritPMStrategy: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  departments?: DepartmentInput[]; 
};

export type CreateOrganizationDto = {
  organizationName: string;
  address: string;
  email: string;
  phone: string;
  industry: string;
  subscriptionPlan: string;
  defaultLanguage: string;
  country: string;
  state: string;
  city: string;
  street: string;
  maxActiveUsers: number;
  logoUrl?: string;
  currency: string;
  maxAssetHierarchyDepth: number;
  inheritShutdownFlag: boolean;
  inheritCriticality: boolean;
  inheritPMStrategy: boolean;
  status?: string;
  departments?: DepartmentInput[];
};

export type UpdateOrganizationDto = {
  organizationName?: string;
  address?: string;
  email?: string;
  phone?: string;
  industry?: string;
  subscriptionPlan?: string;
  defaultLanguage?: string;
  country?: string;
  state?: string;
  city?: string;
  street?: string;
  maxActiveUsers?: number;
  logoUrl?: string;
  currency?: string;
  maxAssetHierarchyDepth?: number;
  inheritShutdownFlag?: boolean;
  inheritCriticality?: boolean;
  inheritPMStrategy?: boolean;
};

/* ==========================================
   ROLES TYPES
   ========================================== */

export type RoleListDto = {
  id: string;
  name: string;
  roleCategory: string;
  isSystemRole: boolean;
  isActive: boolean;
  departmentId?: string;
  userCount: number;
  createdAt: string;
};

export type RoleDetailDto = {
  id: string;
  organizationId: string;
  name: string;
  roleCategory: string;
  description: string;
  isSystemRole: boolean;
  permissions: string;
  departmentId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UpdateRoleDto = {
  name?: string;
  roleCategory?: string;
  description?: string;
  permissions?: string;
  departmentId?: string;
  isActive?: boolean;
};

/* ==========================================
   AUDIT LOGS TYPES
   ========================================== */

export type AuditLogDto = {
  id: string;
  eventType: string;
  userName: string;
  targetType: string;
  targetId: string;
  action: string;
  createdAt: string;
  ipAddress: string;
  details: string;
  oldValues: string;
  newValues: string;
  changedFields: string;
};

export type AuditLogListResponse = {
  items: AuditLogDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type AuditLogStatsResponse = {
  totalAudits: number;
  auditsByEventType: Record<string, number>;
  auditsByUser: Record<string, number>;
  auditsByAction: Record<string, number>;
};

export type AuditLogFilters = {
  eventType?: string;
  userId?: string;
  targetType?: string;
  targetId?: string;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
};

export type AuditLogExportRequest = {
  eventType?: string;
  userId?: string;
  targetType?: string;
  targetId?: string;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
};

export type RoleDto = {
  id: string;
  name: string;
  roleCategory: string;
  isSystemRole: boolean;
  isActive: boolean;
  departmentId?: string;
  userCount: number;
  createdAt: string;
};

export type CreateRoleDto = {
  name: string;
  roleCategory: string;
  description: string;
  permissions: string;
  organizationId: string;
  departmentId?: string;
  isActive: boolean;
};

/* ==========================================
   SUPER ADMIN SERVICE
   ========================================== */

export const superAdminService = {
  /* =========================
     ORGANIZATIONS - Regular Endpoints
     ========================= */

  /**
   * GET /api/Organizations
   * Get all organizations (list view)
   */
  async getOrganizations(token: string): Promise<OrganizationDto[]> {
    return apiFetch<OrganizationDto[]>("/api/Organizations", {
      method: "GET",
      token,
    });
  },

  /**
   * GET /api/Organizations/{id}
   * Get single organization with full details
   */
  async getOrganization(
    id: string,
    token: string,
  ): Promise<OrganizationDetailDto> {
    return apiFetch<OrganizationDetailDto>(`/api/Organizations/${id}`, {
      method: "GET",
      token,
    });
  },

  /**
   * POST /api/Organizations
   * Create new organization
   */
  async createOrganization(
    data: CreateOrganizationDto,
    token: string,
  ): Promise<OrganizationDetailDto> {
    return apiFetch<OrganizationDetailDto>("/api/Organizations", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    });
  },

  /**
   * PUT /api/Organizations/{id}
   * Update organization
   */
  async updateOrganization(
    id: string,
    data: UpdateOrganizationDto,
    token: string,
  ): Promise<OrganizationDetailDto> {
    return apiFetch<OrganizationDetailDto>(`/api/Organizations/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    });
  },

  /**
   * DELETE /api/Organizations/{id}
   * Delete organization
   */
  async deleteOrganization(id: string, token: string): Promise<void> {
    return apiFetch<void>(`/api/Organizations/${id}`, {
      method: "DELETE",
      token,
    });
  },

  /* =========================
     ORGANIZATIONS - Admin Endpoints
     ========================= */

  /**
   * GET /api/admin/Organizations
   * Get all organizations (admin view)
   */
  async adminGetOrganizations(token: string): Promise<OrganizationDto[]> {
    return apiFetch<OrganizationDto[]>("/api/admin/Organizations", {
      method: "GET",
      token,
    });
  },

  /**
   * GET /api/admin/Organizations/{id}
   * Get single organization (admin view)
   */
  async adminGetOrganization(
    id: string,
    token: string,
  ): Promise<OrganizationDetailDto> {
    return apiFetch<OrganizationDetailDto>(`/api/admin/Organizations/${id}`, {
      method: "GET",
      token,
    });
  },

  /**
   * POST /api/admin/Organizations
   * Create new organization (admin)
   */
  async adminCreateOrganization(
    data: CreateOrganizationDto,
    token: string,
  ): Promise<OrganizationDetailDto> {
    return apiFetch<OrganizationDetailDto>("/api/admin/Organizations", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    });
  },

  /**
   * PUT /api/admin/Organizations/{id}
   * Update organization (admin)
   */
  async adminUpdateOrganization(
    id: string,
    data: UpdateOrganizationDto,
    token: string,
  ): Promise<OrganizationDetailDto> {
    return apiFetch<OrganizationDetailDto>(`/api/admin/Organizations/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    });
  },

  /**
   * DELETE /api/admin/Organizations/{id}
   * Delete organization (admin)
   */

  async adminDeleteOrganization(id: string, token: string): Promise<void> {
    console.log(`🔍 Deleting organization with ID: ${id}`);
    return apiFetch<void>(`/api/admin/Organizations/${id}`, {
      method: "DELETE",
      token,
    });
  },

  /**
   * POST /api/admin/Organizations/{id}/suspend
   * Suspend an organization
   */
  async suspendOrganization(id: string, token: string): Promise<void> {
    return apiFetch<void>(`/api/admin/Organizations/${id}/suspend`, {
      method: "POST",
      token,
    });
  },

  /* =========================
     COMPUTED DASHBOARD STATS
     ========================= */

  /**
   * Get dashboard statistics (computed from organizations list)
   */
  async getDashboardStats(token: string): Promise<{
    totalOrganizations: number;
    awaitingApproval: number;
    suspendedOrganizations: number;
    activeOrganizations: number;
  }> {
    try {
      const orgs = await this.getOrganizations(token);

      // Count by status
      const statusCounts = orgs.reduce(
        (acc, org) => {
          const status = (org.status || "").toLowerCase();

          if (status === "pending" || status === "awaiting approval") {
            acc.awaitingApproval++;
          } else if (status === "suspended") {
            acc.suspendedOrganizations++;
          } else if (status === "active") {
            acc.activeOrganizations++;
          }

          return acc;
        },
        {
          totalOrganizations: orgs.length,
          awaitingApproval: 0,
          suspendedOrganizations: 0,
          activeOrganizations: 0,
        },
      );

      return statusCounts;
    } catch (error) {
      // Return empty stats if API fails
      return {
        totalOrganizations: 0,
        awaitingApproval: 0,
        suspendedOrganizations: 0,
        activeOrganizations: 0,
      };
    }
  },

  /* =========================
     ROLES
     ========================= */

  /**
   * GET /api/admin/Roles
   * Get all roles
   */
  async getRoles(token: string): Promise<RoleDto[]> {
    return apiFetch<RoleDto[]>("/api/admin/Roles", {
      method: "GET",
      token,
    });
  },

  /**
   * GET /api/admin/Roles/{id}
   * Get single role by ID
   */
  async getRole(id: string, token: string): Promise<RoleDetailDto> {
    return apiFetch<RoleDetailDto>(`/api/admin/Roles/${id}`, {
      method: "GET",
      token,
    });
  },

  /**
   * POST /api/admin/Roles
   * Create new role
   */
  async createRole(data: CreateRoleDto, token: string): Promise<RoleDetailDto> {
    return apiFetch<RoleDetailDto>("/api/admin/Roles", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    });
  },

  /**
   * PUT /api/admin/Roles/{id}
   * Update role
   */
  async updateRole(
    id: string,
    data: UpdateRoleDto,
    token: string,
  ): Promise<RoleDetailDto> {
    return apiFetch<RoleDetailDto>(`/api/admin/Roles/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    });
  },

  /**
   * DELETE /api/admin/Roles/{id}
   * Delete role
   */
  async deleteRole(id: string, token: string): Promise<void> {
    return apiFetch<void>(`/api/admin/Roles/${id}`, {
      method: "DELETE",
      token,
    });
  },

  /* =========================
   AUDIT LOGS - FIXED ENDPOINTS
   ========================= */

  /**
   * GET /api/audit-logs - FIXED: Changed from /api/audit/logs
   * Get audit logs with optional filters and pagination
   */
  async getAuditLogs(
    filters: AuditLogFilters,
    token: string,
  ): Promise<AuditLogListResponse> {
    const params = new URLSearchParams();

    if (filters.eventType) params.append("EventType", filters.eventType);
    if (filters.userId) params.append("UserId", filters.userId);
    if (filters.targetType) params.append("TargetType", filters.targetType);
    if (filters.targetId) params.append("TargetId", filters.targetId);
    if (filters.startDate) params.append("StartDate", filters.startDate);
    if (filters.endDate) params.append("EndDate", filters.endDate);
    if (filters.pageNumber)
      params.append("PageNumber", filters.pageNumber.toString());
    if (filters.pageSize)
      params.append("PageSize", filters.pageSize.toString());

    const queryString = params.toString();
    // FIXED: Changed from /api/audit/logs to /api/audit-logs
    const url = queryString
      ? `/api/audit-logs?${queryString}`
      : "/api/audit-logs";

    return apiFetch<AuditLogListResponse>(url, {
      method: "GET",
      token,
    });
  },

  /**
   * GET /api/audit-logs/{id}
   * Get single audit log by ID
   */
  async getAuditLog(id: string, token: string): Promise<AuditLogDto> {
    return apiFetch<AuditLogDto>(`/api/audit-logs/${id}`, {
      method: "GET",
      token,
    });
  },

  /**
   * GET /api/audit-logs/stats
   * Get audit log statistics
   */
  async getAuditLogStats(
    startDate?: string,
    endDate?: string,
    token?: string,
  ): Promise<AuditLogStatsResponse> {
    const params = new URLSearchParams();

    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const queryString = params.toString();
    const url = queryString
      ? `/api/audit-logs/stats?${queryString}`
      : "/api/audit-logs/stats";

    return apiFetch<AuditLogStatsResponse>(url, {
      method: "GET",
      token,
    });
  },

  /**
   * POST /api/audit-logs/export
   * Export audit logs (CSV or other format)
   */
  async exportAuditLogs(
    data: AuditLogExportRequest,
    format: string = "csv",
    token: string,
  ): Promise<Blob> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASEURL}/api/audit-logs/export?format=${format}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to export audit logs");
    }

    return response.blob();
  },

  /**
   * GET /api/audit-logs/user/{userId}
   * Get audit logs for a specific user
   */
  async getAuditLogsByUser(
    userId: string,
    pageNumber: number = 1,
    pageSize: number = 50,
    token: string,
  ): Promise<AuditLogListResponse> {
    return apiFetch<AuditLogListResponse>(
      `/api/audit-logs/user/${userId}?pageNumber=${pageNumber}&pageSize=${pageSize}`,
      {
        method: "GET",
        token,
      },
    );
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
