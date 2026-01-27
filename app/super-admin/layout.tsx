// import Breadcrumbs from "./components/Breadcrumbs";
import ImpersonationBanner from "./components/ImpersonationBanner";
import SuperAdminGuard from "./guards/SuperAdminGuard";


export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SuperAdminGuard>
      <div className='flex min-h-screen'>
        <main className="flex-1 overflow-y-auto">
          <ImpersonationBanner />
          {/* <Breadcrumbs /> */}
          {children}
        </main>
      </div>
    </SuperAdminGuard>
  );
}
``