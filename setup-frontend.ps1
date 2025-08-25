# CMMS Frontend Setup for Windows PowerShell

Write-Host "💻 Starting CMMS Frontend Setup..."

# 1️⃣ Install Next.js + TypeScript
npx create-next-app@latest . --typescript --eslint --app --import-alias="@/*" --yes

# 2️⃣ Install TailwindCSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 3️⃣ Install shadcn/ui + lucide-react
npx shadcn-ui@latest init
npm install lucide-react
npx shadcn-ui@latest add button card table dialog input

# 4️⃣ Create folder structure with dynamic routes
$folders = @(
  "src\app\maintenance\assets",
  "src\app\maintenance\assets\[assetId]",
  "src\app\maintenance\work-orders",
  "src\app\maintenance\work-orders\[workOrderId]",
  "src\app\maintenance\preventive-maintenance",
  "src\app\maintenance\preventive-maintenance\[pmId]",
  "src\app\inventory",
  "src\app\inventory\[itemId]",
  "src\app\audit",
  "src\app\administration\user-management",
  "src\app\administration\user-management\[userId]",
  "src\app\administration\organization-setup",
  "src\app\administration\approval-workflows",
  "src\app\reports",
  "src\app\system-settings"
)

foreach ($folder in $folders) {
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
    New-Item -ItemType File -Force -Path "$folder\page.tsx" | Out-Null
    Set-Content "$folder\page.tsx" "// Page for $folder"
}

# 5️⃣ Create root layout and dashboard
$layoutPath = "src\app\layout.tsx"
@"
import React from 'react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <body>
        <div className='flex'>
          {/* Sidebar will go here */}
          <main className='flex-1'>{children}</main>
        </div>
      </body>
    </html>
  );
}
"@ | Set-Content $layoutPath

$dashboardPath = "src\app\page.tsx"
@"
import React from 'react';

export default function DashboardPage() {
  return <div className='p-6 text-2xl font-bold'>Dashboard</div>;
}
"@ | Set-Content $dashboardPath

# 6️⃣ Create components, API, types, utils, styles
New-Item -ItemType Directory -Force -Path "src\components","src\lib\api","src\lib\types","src\utils","src\styles" | Out-Null

$components = @("Sidebar.tsx","Navbar.tsx","Card.tsx","Table.tsx")
foreach ($comp in $components) {
    Set-Content "src\components\$comp" "// Component placeholder"
}

$apis = @("aspnet.ts","django.ts","laravel.ts")
foreach ($api in $apis) {
    Set-Content "src\lib\api\$api" "// API placeholder"
}

$types = @("asset.ts","workOrder.ts","user.ts")
foreach ($type in $types) {
    Set-Content "src\lib\types\$type" "// Type placeholder"
}

Set-Content "src\utils\formatDate.ts" "// Utility function placeholder"
Set-Content "src\styles\globals.css" "/* Global CSS */"

# 7️⃣ Tailwind config
@"
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: {} },
  plugins: [],
}
"@ | Set-Content "tailwind.config.js"

Write-Host "✅ CMMS Frontend setup complete! Run 'code .' to open in VSCode."
