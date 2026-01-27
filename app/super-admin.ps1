$base = "super-admin"

function New-Folder($path) {
    New-Item -ItemType Directory -Path $path -Force | Out-Null
    Write-Host "Created folder: $path"
}

function New-File($path, $content) {
    if (-not (Test-Path $path)) {
        Set-Content -Path $path -Value $content -Encoding UTF8
        Write-Host "Created file: $path"
    }
}

# ---------- Templates (SAFE JSX) ----------

$pageTsx = @"
export default function Page() {
  return <div className='p-6'>Page</div>;
}
"@

$loadingTsx = @"
export default function Loading() {
  return <div className='p-6 animate-pulse'>Loading...</div>;
}
"@

$layoutTsx = @"
import SuperAdminGuard from '../guards/SuperAdminGuard';
import SuperAdminSidebar from '../components/SuperAdminSidebar';
import Breadcrumbs from '../components/Breadcrumbs';
import ImpersonationBanner from '../components/ImpersonationBanner';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SuperAdminGuard>
      <div className='flex min-h-screen'>
        <SuperAdminSidebar />
        <main className='flex-1 bg-gray-50'>
          <ImpersonationBanner />
          <Breadcrumbs />
          {children}
        </main>
      </div>
    </SuperAdminGuard>
  );
}
"@

# ---------- Root ----------
New-Folder $base
New-File "$base/page.tsx" $pageTsx
New-File "$base/loading.tsx" $loadingTsx
New-File "$base/layout.tsx" $layoutTsx

# ---------- Sections ----------
$sections = @(
  "dashboard",
  "organizations",
  "organizations/list",
  "organizations/create",
  "organizations/[orgId]",
  "organizations/[orgId]/overview",
  "organizations/[orgId]/users",
  "organizations/[orgId]/subscription",
  "organizations/[orgId]/activity",
  "users",
  "roles",
  "audit-logs",
  "system-settings",
  "profile"
)

foreach ($section in $sections) {
    $path = "$base/$section"
    New-Folder $path
    New-File "$path/page.tsx" $pageTsx
    New-File "$path/loading.tsx" $loadingTsx
    New-File "$path/layout.tsx" $layoutTsx
}

# ---------- Components ----------
New-Folder "$base/components"

New-File "$base/components/SuperAdminSidebar.tsx" @"
export default function SuperAdminSidebar() {
  return (
    <aside className='w-64 bg-white border-r p-4'>
      <nav className='space-y-2'>
        <a href='/super-admin/dashboard'>Dashboard</a>
        <a href='/super-admin/organizations'>Organizations</a>
        <a href='/super-admin/users'>System Users</a>
        <a href='/super-admin/roles'>Roles</a>
        <a href='/super-admin/audit-logs'>Audit Logs</a>
        <a href='/super-admin/system-settings'>System Settings</a>
      </nav>
    </aside>
  );
}
"@

New-File "$base/components/Breadcrumbs.tsx" @"
'use client';
import { usePathname } from 'next/navigation';

export default function Breadcrumbs() {
  const path = usePathname().split('/').filter(Boolean);
  return <div className='p-4 text-sm text-gray-600'>{path.join(' / ')}</div>;
}
"@

New-File "$base/components/ImpersonationBanner.tsx" @"
'use client';

export default function ImpersonationBanner() {
  const impersonating = false;
  if (!impersonating) return null;

  return (
    <div className='bg-yellow-100 text-yellow-900 p-3 text-center'>
      You are viewing this organization in read-only mode
    </div>
  );
}
"@

# ---------- Guards ----------
New-Folder "$base/guards"

New-File "$base/guards/SuperAdminGuard.tsx" @"
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function SuperAdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const role = 'SUPER_ADMIN';

  useEffect(() => {
    if (role !== 'SUPER_ADMIN') router.replace('/unauthorized');
  }, [role, router]);

  return <>{children}</>;
}
"@

# ---------- Config ----------
New-Folder "$base/config"

New-File "$base/config/superAdminRoutes.ts" @"
export const superAdminRoutes = [
  { label: 'Dashboard', path: '/super-admin/dashboard' },
  { label: 'Organizations', path: '/super-admin/organizations' },
  { label: 'Users', path: '/super-admin/users' },
  { label: 'Roles', path: '/super-admin/roles' },
  { label: 'Audit Logs', path: '/super-admin/audit-logs' },
  { label: 'System Settings', path: '/super-admin/system-settings' }
];
"@

Write-Host "`n✅ Super Admin UI scaffold COMPLETE"
