// app/inventory/[itemId]/page.tsx
import React from "react";

interface PageProps {
  params: { pmId: string };
}

export default function ItemPage({ params }: PageProps) {
  return (
    <div>
      <h1>PM ID: {params.pmId}</h1>
    </div>
  );
}
