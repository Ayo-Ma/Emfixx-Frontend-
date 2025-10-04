// app/inventory/[itemId]/page.tsx
import React from "react";

interface PageProps {
  params: { workOrderId: string };
}

export default function ItemPage({ params }: PageProps) {
  return (
    <div>
      <h1>Work Order ID: {params.workOrderId}</h1>
    </div>
  );
}
