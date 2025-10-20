// app/components/common/OfflineBanner.tsx
"use client";

import React, { useEffect, useState } from "react";

export const OfflineBanner: React.FC = () => {
  const [online, setOnline] = useState<boolean>(typeof navigator !== "undefined" ? navigator.onLine : true);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (online) return null;
  return (
    <div className="w-full py-1 text-center text-white bg-yellow-500">
      Offline Mode — changes will sync when connection is restored.
    </div>
  );
};
export default OfflineBanner;
