import type { AppProps } from "next/app";
import "@/styles/globals.css";
import DashboardLayout from "./components/layouts/DashboardLayout";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <DashboardLayout>
      <Component {...pageProps} />
    </DashboardLayout>
  );
}
