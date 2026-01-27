"use client";

import { GalleryUpload } from "app/components/common/GalleryImage";
import { Input, Select } from "app/components/ui";
import DashboardLayout from "../components/layouts/DashboardLayout";

import { useState } from "react";
import { EditIcon, SaveIcon } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

export default function OrganizationProfilePage() {
  const tabs = [
    { id: "ops", label: "Operational Settings" },
    { id: "approval", label: "Approval Workflow & Signatories" },
    { id: "permission", label: "Roles and Permissions" },
    { id: "structure", label: "Organization Structure" },
    { id: "templates", label: "Templates" },
    { id: "compliance", label: "Compliance & Certificates" },
  ];

    const { push } = useToast();

  const onSave = () => {
    if (mode == "view")
    {setMode("edit");}
    else{
      push({ type: "info", message: "Save not yet implemented" });
    }
  };

 const [activeTab, setActiveTab] = useState("ops");
 const [mode, setMode] = useState<"view" | "edit">("view");

  return (
        <DashboardLayout
      navbarTitle={"Organization Profile"}
      navbarButtonText={mode === "edit" ? "Save Changes" : "Edit Profile"}
     navbarButtonIcon={mode === "edit" ? <SaveIcon className="w-4 h-4" /> : <EditIcon className="w-4 h-4" /> }
      navbarButtonClick={onSave}
    >
      <div className="flex flex-col w-full h-fit">

        {/* ---------- MAIN INFO (LOGO + FIELDS) ---------- */}
        <div className="flex gap-6 mb-6">
          {/* LOGO UPLOADS */}
    
            <GalleryUpload 
            maxImages={1}
            />

          {/* FORM FIELDS */}
          <div className="flex flex-col w-full gap-4">

            {/* Row 1 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Organization Name:</label>
                <Input className="h-[32px]" />
              </div>
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Registration Number:</label>
                <Input className="h-[32px]" />
              </div> 
            </div>
            {/* Row 2 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Phone:</label>
                <Input className="h-[32px]" />
              </div>
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">
                  Email Address:
                </label>
                <Input className="h-[32px]" />
              </div>
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Website:</label>
                <Input className="h-[32px]" />
              </div>
            </div>

            {/* Row 5 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Address:</label>
                <Input className="h-[32px]" />
              </div>
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">City:</label>
                <Input className="h-[32px]" />
              </div>
            </div>

            {/* Row 6 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">State:</label>
                <Input className="h-[32px]" />
              </div>

              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Country:</label>
                <Input className="h-[32px]" />
              </div>
            </div>

            {/* Row 7 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">
                  Primary Brand Color:
                </label>
                <Input placeholder="#0052CC" className="h-[32px]" />
              </div>

              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">
                  Secondary Brand Color:
                </label>
                <Input placeholder="#FF9900" className="h-[32px]" />
              </div>
            </div>

            {/* Row 2 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[180px]">Currency:</label>
                <Select
                  options={["NGN", "USD", "EUR", "GBP"]}
                  className="h-[32px] w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ---------- TABS ---------- */}
        <div className="mt-6">
          <div className="flex gap-2 pb-0">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1 rounded-t-md ${
                  activeTab === t.id ? "bg-white" : "text-gray-600"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

            {/* ---------- TAB BODY ---------- */}
            <div className="mt-0 bg-white p-4 rounded-b-md overflow-y-auto min-h-[320px]">

            {activeTab === "ops" && <OperationalSettingsTab />}
            {activeTab === "approval" && <SignatoryTab />}
            {activeTab === "permission" && <PermissionMatrixTab />}
            {activeTab === "structure" && <FacilitiesTab />}

            {activeTab === "templates" && <TemplatesTab/>}

            {activeTab === "compliance" && <ComplianceTab />}

            </div>

        </div>
      </div>
    </DashboardLayout>
  );
}

/* ============================================================
   3. OPERATIONAL SETTINGS
=============================================================== */

function OperationalSettingsTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-xl">
      <h2 className="mb-4 text-lg font-semibold">Operational Settings</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input label="Business Hours Start" type="time" />
        <Input label="Business Hours End" type="time" />

        <Select
          label="Work Week Days"
          options={["Mon–Fri", "Mon–Sat", "Custom"]}
        />
        <Select
          label="Default Shift Schedule"
          options={["Day", "Night", "Rotational"]}
        />

        <Select label="Time Format" options={["12h", "24h"]} />
        <Select
          label="Date Format"
          options={["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]}
        />
      </div>

      {/* PREFIXES */}
      <h3 className="mt-6 mb-2 font-semibold text-md">
        Document Prefix Settings
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input label="Work Order Prefix" placeholder="WO-" />
        <Input label="Preventive Maintenance Prefix" placeholder="PM-" />
        <Input label="Purchase Requisition Prefix" placeholder="PR-" />
        <Input label="Purchase Order Prefix" placeholder="PO-" />
      </div>

      <Input
        className="mt-4"
        label="Numbering Format (Auto-increment rules)"
        placeholder="0001, 0010, 1000"
      />
    </div>
  );
}

/* ============================================================
   4. APPROVAL WORKFLOW & SIGNATORY SETUP
=============================================================== */

function SignatoryTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-xl">
      <h2 className="mb-4 text-lg font-semibold">
        Approval Workflow & Signatories
      </h2>

      <table className="w-full mt-4 text-sm border">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-3 py-2 border">Name</th>
            <th className="px-3 py-2 border">Role</th>
            <th className="px-3 py-2 border">Approval Level</th>
            <th className="px-3 py-2 border">Applies To</th>
            <th className="px-3 py-2 border">Signature Type</th>
            <th className="px-3 py-2 border"></th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="px-3 py-2 border">John Doe</td>
            <td className="px-3 py-2 border">Approver</td>
            <td className="px-3 py-2 border">Level 1</td>
            <td className="px-3 py-2 border">Work Orders</td>
            <td className="px-3 py-2 border">Uploaded</td>
            <td className="px-3 py-2 text-blue-600 border cursor-pointer">
              Edit
            </td>
          </tr>
        </tbody>
      </table>

      <button className="px-5 py-2 mt-4 text-white bg-blue-600 rounded-lg">
        Add Signatory
      </button>

      <div className="mt-6">
        <h3 className="mb-2 font-semibold text-md">Signature Types</h3>
        <ul className="ml-5 text-sm list-disc">
          <li>Drawn signature</li>
          <li>Uploaded signature image</li>
          <li>Secure digital signature (PIN-protected)</li>
        </ul>
      </div>
    </div>
  );
}

/* ============================================================
   5. PERMISSION MATRIX
=============================================================== */

function PermissionMatrixTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-xl">
      <h2 className="mb-4 text-lg font-semibold">Permission Matrix</h2>

      <p className="mb-4 text-sm text-gray-600">
        Read-only summary of role permissions from the Admin Module.
      </p>

      <div className="overflow-auto">
        <table className="w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 border">Role</th>
              <th className="px-3 py-2 border">View</th>
              <th className="px-3 py-2 border">Create</th>
              <th className="px-3 py-2 border">Edit</th>
              <th className="px-3 py-2 border">Approve</th>
              <th className="px-3 py-2 border">Close</th>
              <th className="px-3 py-2 border">Delete</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="px-3 py-2 border">Technician</td>
              <td className="px-3 py-2 text-center border">Yes</td>
              <td className="px-3 py-2 text-center border">No</td>
              <td className="px-3 py-2 text-center border">Partial</td>
              <td className="px-3 py-2 text-center border">No</td>
              <td className="px-3 py-2 text-center border">No</td>
              <td className="px-3 py-2 text-center border">No</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   6. FACILITIES & LOCATIONS
=============================================================== */

function FacilitiesTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-xl">
      <h2 className="mb-4 text-lg font-semibold">Facilities & Locations</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Input label="Add New Plant / Site" placeholder="Lagos Plant" />
        <Input label="Add Department" placeholder="Maintenance" />
        <Input label="Add Zone / Unit" placeholder="Utilities" />
      </div>

      <table className="w-full mt-6 text-sm border">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-3 py-2 border">Name</th>
            <th className="px-3 py-2 border">Type</th>
            <th className="px-3 py-2 border"></th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="px-3 py-2 border">Ikeja Plant</td>
            <td className="px-3 py-2 border">Plant / Site</td>
            <td className="px-3 py-2 text-blue-600 border cursor-pointer">
              Manage
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================
   7. TEMPLATES
=============================================================== */

function TemplatesTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-xl">
      <h2 className="mb-4 text-lg font-semibold">
        Document & Email Templates
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Select
          label="Template Type"
          options={[
            "Work Order",
            "Job Card",
            "Purchase Requisition",
            "Purchase Order",
            "NCR",
            "Job Completion Certificate",
            "Inventory Request",
            "Notification Email",
          ]}
        />

        <Input
          label="Template Name"
          placeholder="Standard Work Order Template"
        />
      </div>

      <input
        type="textarea"
        className="mt-4"
        placeholder="Write template here. You may use variables like {{asset_name}}, {{wo_number}}, {{date}}"
      />

      <button className="px-5 py-2 mt-4 text-white bg-blue-600 rounded-lg">
        Save Template
      </button>
    </div>
  );
}

/* ============================================================
   8. COMPLIANCE & CERTIFICATES
=============================================================== */

function ComplianceTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-xl">
      <h2 className="mb-4 text-lg font-semibold">Compliance & Certificates</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input label="Document Name" placeholder="ISO 9001 Certificate" />
        <Input label="Validity Period" type="date" />
      </div>

      <div className="mt-4">
        <label className="block mb-2 text-sm font-medium">Upload File</label>
        <input type="file" className="block text-sm" />
      </div>

      <Select
        className="mt-4"
        label="Reminder Settings"
        options={["No Reminder", "7 Days Before", "30 Days Before"]}
      />

      <button className="px-5 py-2 mt-6 text-white bg-blue-600 rounded-lg">
        Add Compliance Record
      </button>
    </div>
  );
}
