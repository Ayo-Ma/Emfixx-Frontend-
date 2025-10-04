// app/inventory/[itemId]/page.tsx
import React from "react";

interface PageProps {
  params: { itemId: string };
}

export default function ItemPage({ params }: PageProps) {
  return (
    <div>
      <h1>Inventory Item: {params.itemId}</h1>
    </div>
  );
}
