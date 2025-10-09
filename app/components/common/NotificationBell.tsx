"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";

interface NotificationBellProps {
  apiUrl?: string;
  testMode?: boolean;
  onClick?: () => void;
  href?: string; // Optional navigation link
}

const NotificationBell: React.FC<NotificationBellProps> = ({
  apiUrl = "/api/notifications",
  testMode = true,
  onClick,
  href,
}) => {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (testMode) {
        // mock data for testing
        setTimeout(() => setUnreadCount(10), 800);
      } else {
        try {
          const res = await fetch(apiUrl);
          if (res.ok) {
            const data = await res.json();
            setUnreadCount(data.unread || 0);
          }
        } catch (err) {
          console.error("Notification fetch failed:", err);
        }
      }
    };
    fetchNotifications();
  }, [apiUrl, testMode]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick();
    if (href) router.push(href);
  };

  return (
    <button
      onClick={handleClick}
      className="relative p-2 transition hover:bg-gray-100"
      aria-label="Notifications"
    >
      <Bell className="w-6 h-6 text-gray-700" />
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center">
          {unreadCount}
        </span>
      )}
    </button>
  );
};

export default NotificationBell;
