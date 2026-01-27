import fs from "fs";
import path from "path";

// Helper to create folder if not exists
function createDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log("📂 Created:", dirPath);
  } else {
    console.log("⏩ Skipped (exists):", dirPath);
  }
}

// Helper to create file if not exists
function createFile(filePath, content = "") {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("📄 Created:", filePath);
  } else {
    console.log("⏩ Skipped (exists):", filePath);
  }
}

// Base directory
const base = process.cwd();

// Folder structure
const structure = [
  "app/auth/login",
  "app/auth/signup",
  "app/auth/reset-password",
  "app/dashboard/profile",
  "app/dashboard/settings",
  "app/ui-demo",
  "app/context",
  "components/layout",
  "components/navigation",
  "components/ui/form",
  "components/ui/profile",
  "components/ui/views",
  "public",
  "styles",
];

// Files with defaults
const files = {
  "app/layout.tsx": `export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}`,
  "app/page.tsx": `export default function HomePage() {
  return <h1 className="text-2xl font-bold">Welcome to Next.js + Tailwind + TS!</h1>;
}`,
  "app/context/AuthContext.tsx": `// AuthContext placeholder
"use client";
import { createContext, useContext, useState } from "react";

const AuthContext = createContext<any>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(null);
  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);`,
  "components/layout/AuthLayout.tsx": `export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-2">
      <div className="bg-gray-100 flex flex-col justify-between p-8">
        <div>Logo</div>
        <footer className="text-sm text-gray-500">&copy; 2025 Your Company</footer>
      </div>
      <div className="flex items-center justify-center p-8">{children}</div>
    </div>
  );
}`,
  "components/layout/DashboardLayout.tsx": `import Navbar from "@/components/navigation/Navbar";
import Sidebar from "@/components/navigation/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Navbar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}`,
  "components/navigation/Navbar.tsx": `export default function Navbar() {
  return (
    <nav className="bg-white shadow px-6 py-3 flex justify-between">
      <h1 className="font-bold">Navbar</h1>
    </nav>
  );
}`,
  "components/navigation/Sidebar.tsx": `export default function Sidebar() {
  return (
    <aside className="w-64 bg-gray-800 text-white p-4">Sidebar</aside>
  );
}`,
  "components/ui/index.ts": `export * from "./form";
export * from "./profile";
export * from "./views";`,
  "styles/globals.css": `@tailwind base;
@tailwind components;
@tailwind utilities;`,
};

// Placeholder UI components
const uiComponents = {
  // --- Form Components ---
  "components/ui/form/Input.tsx": `type Props = React.InputHTMLAttributes<HTMLInputElement>;
export default function Input(props: Props) {
  return <input {...props} className="w-full px-3 py-2 border rounded-lg focus:ring focus:ring-blue-500" />;
}`,
  "components/ui/form/TextArea.tsx": `type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement>;
export default function TextArea(props: Props) {
  return <textarea {...props} className="w-full px-3 py-2 border rounded-lg focus:ring focus:ring-blue-500" />;
}`,
  "components/ui/form/Select.tsx": `type Props = React.SelectHTMLAttributes<HTMLSelectElement>;
export default function Select(props: Props) {
  return <select {...props} className="w-full px-3 py-2 border rounded-lg focus:ring focus:ring-blue-500" />;
}`,
  "components/ui/form/Checkbox.tsx": `type Props = React.InputHTMLAttributes<HTMLInputElement>;
export default function Checkbox(props: Props) {
  return (
    <label className="inline-flex items-center">
      <input type="checkbox" {...props} className="form-checkbox h-4 w-4 text-blue-600" />
      <span className="ml-2">{props.title}</span>
    </label>
  );
}`,
  "components/ui/form/RadioGroup.tsx": `type Props = React.InputHTMLAttributes<HTMLInputElement>;
export default function Radio(props: Props) {
  return (
    <label className="inline-flex items-center">
      <input type="radio" {...props} className="form-radio h-4 w-4 text-blue-600" />
      <span className="ml-2">{props.title}</span>
    </label>
  );
}`,
  "components/ui/form/Switch.tsx": `type Props = React.InputHTMLAttributes<HTMLInputElement>;
export default function Switch(props: Props) {
  return (
    <label className="flex items-center cursor-pointer">
      <input type="checkbox" {...props} className="sr-only" />
      <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-blue-600 relative">
        <div className="dot absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition peer-checked:translate-x-5"></div>
      </div>
    </label>
  );
}`,
  "components/ui/form/Button.tsx": `type Props = React.ButtonHTMLAttributes<HTMLButtonElement>;
export default function Button({ children, ...props }: Props) {
  return (
    <button {...props} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
      {children}
    </button>
  );
}`,
  "components/ui/form/ErrorMessage.tsx": `export default function ErrorMessage({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-red-500 text-sm">{message}</p>;
}`,

  // --- Profile Components ---
  "components/ui/profile/Avatar.tsx": `export default function Avatar({ src, alt }: { src?: string; alt?: string }) {
  return <img src={src || "/default-avatar.png"} alt={alt || "User"} className="w-10 h-10 rounded-full" />;
}`,
  "components/ui/profile/AvatarWithFallback.tsx": `export default function AvatarWithFallback({ src, name }: { src?: string; name: string }) {
  if (src) return <img src={src} alt={name} className="w-10 h-10 rounded-full" />;
  return <div className="w-10 h-10 bg-gray-300 flex items-center justify-center rounded-full">{name[0]}</div>;
}`,
  "components/ui/profile/AvatarUpload.tsx": `"use client";
import { useState } from "react";

export default function AvatarUpload() {
  const [preview, setPreview] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  };

  return (
    <div>
      <label className="block mb-2">Upload Avatar</label>
      <input type="file" accept="image/*" onChange={handleChange} />
      {preview && <img src={preview} alt="Preview" className="w-20 h-20 rounded-full mt-2" />}
    </div>
  );
}`,

  // --- Views Components ---
  "components/ui/views/Card.tsx": `export default function Card({ children }: { children: React.ReactNode }) {
  return <div className="bg-white p-4 rounded-xl shadow">{children}</div>;
}`,
  "components/ui/views/StatCard.tsx": `export default function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow text-center">
      <p className="text-gray-500">{label}</p>
      <h2 className="text-2xl font-bold">{value}</h2>
    </div>
  );
}`,
  "components/ui/views/ListItem.tsx": `export default function ListItem({ text }: { text: string }) {
  return <li className="px-4 py-2 border-b">{text}</li>;
}`,
  "components/ui/views/Modal.tsx": `"use client";
export default function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg relative">
        <button onClick={onClose} className="absolute top-2 right-2">✕</button>
        {children}
      </div>
    </div>
  );
}`,
  "components/ui/views/Tabs.tsx": `import { useState } from "react";

export default function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="flex space-x-4 border-b">
        {tabs.map((tab, idx) => (
          <button key={idx} onClick={() => setActive(idx)} className={\`pb-2 \${active === idx ? "border-b-2 border-blue-600 font-semibold" : ""}\`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mt-4">{tabs[active].content}</div>
    </div>
  );
}`,
  "components/ui/views/Pagination.tsx": `export default function Pagination({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex justify-center space-x-2 mt-4">
      {Array.from({ length: total }, (_, i) => (
        <button key={i} className={\`px-3 py-1 rounded \${current === i + 1 ? "bg-blue-600 text-white" : "bg-gray-200"}\`}>
          {i + 1}
        </button>
      ))}
    </div>
  );
}`,
  "components/ui/views/Loader.tsx": `export default function Loader() {
  return <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>;
}`,
};

// Run structure creation
structure.forEach((dir) => createDir(path.join(base, dir)));
Object.entries(files).forEach(([file, content]) =>
  createFile(path.join(base, file), content)
);
Object.entries(uiComponents).forEach(([file, content]) =>
  createFile(path.join(base, file), content)
);
