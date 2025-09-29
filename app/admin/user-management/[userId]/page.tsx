// app/administration/user-management/[userId]/page.tsx

"use client";

import React from "react";
import { useParams } from "next/navigation";

export default function UserDetailsPage() {
  const params = useParams();
  const userId = params?.userId as string;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">User Details</h1>
      <p className="mt-4">Viewing details for user ID: {userId}</p>
    </div>
  );
}
