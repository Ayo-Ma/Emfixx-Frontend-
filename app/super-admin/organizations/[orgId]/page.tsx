/* =========================
app/super-admin/organizations/[orgId]/page.tsx
========================= */
'use client';

import { useState } from 'react';

type TabKey = 'overview' | 'users' | 'subscription' | 'activity';

export default function OrganizationPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold">Organization</h1>
        <p className="text-sm text-gray-500">
          Manage organization details, users, and subscription
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <TabButton
          label="Overview"
          active={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
        />
        <TabButton
          label="Users"
          active={activeTab === 'users'}
          onClick={() => setActiveTab('users')}
        />
        <TabButton
          label="Subscription"
          active={activeTab === 'subscription'}
          onClick={() => setActiveTab('subscription')}
        />
        <TabButton
          label="Activity"
          active={activeTab === 'activity'}
          onClick={() => setActiveTab('activity')}
        />
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'users' && <UsersTab />}
      {activeTab === 'subscription' && <SubscriptionTab />}
      {activeTab === 'activity' && <ActivityTab />}
    </div>
  );
}

/* =========================
Tab Button
========================= */
function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
        active
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      {label}
    </button>
  );
}

/* =========================
Overview Tab
========================= */
function OverviewTab() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <StatCard title="Status" value="Active" />
      <StatCard title="Users" value="45" />
      <StatCard title="Plan" value="Enterprise" />
    </div>
  );
}

/* =========================
Users Tab
========================= */
function UsersTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-2xl">
      <p className="text-sm text-gray-500">
        User management coming here
      </p>
    </div>
  );
}

/* =========================
Subscription Tab
========================= */
function SubscriptionTab() {
  return (
    <div className="p-6 space-y-2 bg-white border shadow-sm rounded-2xl">
      <p>
        <span className="font-medium">Plan:</span> Enterprise
      </p>
      <p>
        <span className="font-medium">Status:</span> Active
      </p>
      <p>
        <span className="font-medium">Renewal:</span> 2026-12-31
      </p>
    </div>
  );
}

/* =========================
Activity Tab
========================= */
function ActivityTab() {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-2xl">
      <ul className="space-y-2 text-sm">
        <li>• User created</li>
        <li>• Subscription updated</li>
        <li>• Login event</li>
      </ul>
    </div>
  );
}

/* =========================
Reusable Stat Card
========================= */
function StatCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="p-6 bg-white border shadow-sm rounded-2xl">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}
