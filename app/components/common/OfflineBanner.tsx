"use client";

import React, { useEffect, useState } from "react";

export const OfflineBanner: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setMounted(true);
    setOnline(navigator.onLine);

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // 🟩 Prevent SSR mismatch
  if (!mounted || online) return null;

  return (
    <div className="w-full py-1 text-center text-white bg-yellow-500">
      Offline Mode — changes will sync when connection is restored.
    </div>
  );
};

export default OfflineBanner;
