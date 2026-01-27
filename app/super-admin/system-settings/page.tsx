"use client";

import React, { useState } from "react";
import {
  Settings,
  Shield,
  Users,
  Building2,
  Wrench,
  Boxes,
  Bell,
  Plug,
  FileCheck,
  CreditCard,
  Cpu,
  SaveIcon,
} from "lucide-react";

import SuperAdminLayout from "../components/SuperAdminLayout";
import { SubNav } from "app/components/common/SubNav";
import { KPICard } from "app/components/ui";

/* =========================
Tabs Definition
========================= */
const SETTINGS_TABS = [
  { key: "general", label: "General", icon: Settings },
  { key: "security", label: "Security", icon: Shield },
  { key: "users", label: "Users & Roles", icon: Users },
  { key: "organizations", label: "Organizations", icon: Building2 },
  { key: "work-orders", label: "Work Orders", icon: Wrench },
  { key: "assets", label: "Assets", icon: Boxes },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "integrations", label: "Integrations", icon: Plug },
  { key: "compliance", label: "Compliance", icon: FileCheck },
  { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
  { key: "advanced", label: "Advanced", icon: Cpu },
] as const;

type SettingsTabKey = (typeof SETTINGS_TABS)[number]["key"];

/* =========================
Page
========================= */
const SystemSettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] =
    useState<SettingsTabKey>("general");

  return (
    <SuperAdminLayout
      navbarTitle="System Settings"
      apiUrl="/api/system-settings"
      navbarButtonIcon={<SaveIcon/>}
      navbarButtonText="Save Changes"
    >
        {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 pb-2 border-b sm:grid-cols-3 lg:grid-cols-6">
        {SETTINGS_TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition ${
              activeTab === key
                ? "bg-[#00104c] text-white rounded-md"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

        {/* Tab Content */}
        <div className="bg-white border rounded-2xl p-6 min-h-[300px]">
          {renderTabContent(activeTab)}
        </div>
    </SuperAdminLayout>
  );
};

export default SystemSettingsPage;

/* =========================
Tab Renderer
========================= */
/* =========================
Tab Renderer (Real Settings)
========================= */
function renderTabContent(tab: SettingsTabKey) {
  switch (tab) {
    case "general":
      return (
        <Section title="General System Settings">
          <TextSetting label="Platform Name" />
          <SelectSetting
            label="Default Timezone"
            options={["UTC", "Africa/Lagos", "Europe/London"]}
          />
          <SelectSetting
            label="Default Date Format"
            options={["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]}
          />
          <SelectSetting
            label="Default Language"
            options={["English", "French"]}
          />
          <ToggleSetting label="Maintenance Mode" />
        </Section>
      );

    case "security":
      return (
        <Section title="Security & Authentication">
          <NumberSetting label="Session Timeout (minutes)" />
          <NumberSetting label="Max Login Attempts" />
          <ToggleSetting label="Enforce Two-Factor Authentication (2FA)" />
          <NumberSetting label="JWT Expiry (minutes)" />
          <TextareaSetting label="IP Whitelisting (comma-separated)" />
        </Section>
      );

    case "users":
      return (
        <Section title="User & Role Defaults">
          <SelectSetting
            label="Default Role Category"
            options={["Technician", "Supervisor", "Admin"]}
          />
          <SelectSetting
            label="Default User Status"
            options={["Active", "Pending"]}
          />
          <ToggleSetting label="Protect Core Roles from Editing" />
          <MultiSelectSetting
            label="Minimum Required Permissions"
            options={[
              "View Assets",
              "View Work Orders",
              "Log Findings",
            ]}
          />
        </Section>
      );

    case "organizations":
      return (
        <Section title="Organization Defaults">
          <MultiSelectSetting
            label="Default Modules Enabled"
            options={["Assets", "Work Orders", "Inventory"]}
          />
          <SelectSetting
            label="Default Workflow Mode"
            options={["Basic", "Advanced"]}
          />
          <ToggleSetting label="Auto-Create Organization Admin" />
          <SelectSetting
            label="Default Approval Rules"
            options={["None", "Single-Level", "Multi-Level"]}
          />
        </Section>
      );

    case "work-orders":
      return (
        <Section title="Work Order Global Rules">
          <MultiSelectSetting
            label="Mandatory Work Order Fields"
            options={["Asset", "Category", "Priority"]}
          />
          <ToggleSetting label="Allow Backdated Work Orders" />
          <ToggleSetting label="Require Failure Codes" />
          <NumberSetting label="Max Attachments Per Work Order" />
          <ToggleSetting label="Enable Certificate Engine" />
        </Section>
      );

    case "assets":
      return (
        <Section title="Asset Global Rules">
          <SelectSetting
            label="Asset ID Strategy"
            options={["Auto", "Manual", "Hybrid"]}
          />
          <MultiSelectSetting
            label="Mandatory Asset Fields"
            options={["Category", "Location", "Manufacturer"]}
          />
          <ToggleSetting label="Allow Asset Deletion" />
          <ToggleSetting label="Enforce QR Code Generation" />
        </Section>
      );

    case "notifications":
      return (
        <Section title="Notification & Email">
          <TextSetting label="Default Email Sender" />
          <TextSetting label="SMTP Provider / API Key" />
          <NumberSetting label="Email Throttling (per minute)" />
          <ToggleSetting label="Lock Email Templates from Org Editing" />
        </Section>
      );

    case "integrations":
      return (
        <Section title="Integrations">
          <TextSetting label="Webhook Base URL" />
          <NumberSetting label="API Rate Limit (requests/min)" />
          <ToggleSetting label="Enable ERP Integration" />
          <SelectSetting
            label="SSO Provider"
            options={["None", "Azure AD", "Okta"]}
          />
          <SelectSetting
            label="Map Provider"
            options={["Google Maps", "Mapbox"]}
          />
        </Section>
      );

    case "compliance":
      return (
        <Section title="Compliance & Audit">
          <NumberSetting label="Audit Log Retention (days)" />
          <ToggleSetting label="Immutable Audit Logs" />
          <SelectSetting
            label="Data Residency"
            options={["Global", "EU", "Africa"]}
          />
          <ToggleSetting label="Export Compliance Mode" />
        </Section>
      );

    case "subscriptions":
      return (
        <Section title="Subscription & Limits">
          <NumberSetting label="Max Users Per Organization" />
          <NumberSetting label="Max Assets Per Organization" />
          <NumberSetting label="Storage Limit (GB)" />
          <TextareaSetting label="Feature Gating Rules (JSON)" />
        </Section>
      );

    case "advanced":
      return (
        <DangerSection title="Advanced / System Controls">
          <ToggleSetting label="Enable Background Jobs" />
          <NumberSetting label="Cache TTL (minutes)" />
          <SelectSetting
            label="System Log Level"
            options={["Info", "Warn", "Error"]}
          />
          <ToggleSetting label="Read-Only Emergency Mode" />
        </DangerSection>
      );

    default:
      return null;
  }
}


/* =========================
Shared Types
========================= */
interface SectionProps {
  title: string;
  children: React.ReactNode;
}

interface SettingProps {
  label: string;
}

interface SelectSettingProps extends SettingProps {
  options: string[];
}

/* =========================
Layout Sections
========================= */
function Section({ title, children }: SectionProps) {
  return (
    <div className="space-y-4">
      <h4 className="text-lg font-semibold">{title}</h4>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}

function DangerSection({ title, children }: SectionProps) {
  return (
    <div className="p-4 space-y-4 border border-red-300 rounded-xl bg-red-50">
      <h2 className="text-lg font-semibold text-red-700">{title}</h2>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}

/* =========================
Settings Inputs
========================= */
const TextSetting: React.FC<SettingProps> = ({ label }) => (
  <label className="flex flex-col text-sm">
    {label}
    <input className="p-2 border rounded-lg" />
  </label>
);

const NumberSetting: React.FC<SettingProps> = ({ label }) => (
  <label className="flex flex-col text-sm">
    {label}
    <input type="number" className="p-2 border rounded-lg" />
  </label>
);

const ToggleSetting: React.FC<SettingProps> = ({ label }) => (
  <label className="flex items-center gap-2 text-sm">
    <input type="checkbox" />
    {label}
  </label>
);

const SelectSetting: React.FC<SelectSettingProps> = ({
  label,
  options,
}) => (
  <label className="flex flex-col text-sm">
    {label}
    <select className="p-2 border rounded-lg">
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </label>
);

const MultiSelectSetting: React.FC<SelectSettingProps> = ({
  label,
  options,
}) => (
  <label className="flex flex-col text-sm">
    {label}
    <select multiple className="h-24 p-2 border rounded-lg">
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </label>
);

const TextareaSetting: React.FC<SettingProps> = ({ label }) => (
  <label className="flex flex-col text-sm">
    {label}
    <textarea className="h-24 p-2 border rounded-lg" />
  </label>
);