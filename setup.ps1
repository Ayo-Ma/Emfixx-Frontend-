$folders = @(
  # Maintenance
  "app\maintenance\assets",
  "app\maintenance\assets\[assetId]",
  "app\maintenance\work-orders",
  "app\maintenance\work-orders\[workOrderId]",
  "app\maintenance\preventive-maintenance",
  "app\maintenance\preventive-maintenance\[pmId]",

  # Inventory
  "app\inventory",
  "app\inventory\[itemId]",

  # Audit
  "app\audit",

  # Administration
  "app\administration\user-management",
  "app\administration\user-management\[userId]",
  "app\administration\organization-setup",
  "app\administration\approval-workflows",

  # Reports
  "app\reports",

  # System Settings
  "app\system-settings"
)

foreach ($folder in $folders) {
  New-Item -ItemType Directory -Force -Path $folder | Out-Null
  New-Item -ItemType File -Force -Path "$folder\page.tsx" | Out-Null
  Set-Content "$folder\page.tsx" @"
// Page for $folder
export default function Page() {
  return <div className='p-2 font-medium'>$(($folder -replace 'app\\','/').Replace('\','/'))</div>;
}
"@
}
