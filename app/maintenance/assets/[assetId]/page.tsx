// app/inventory/[itemId]/page.tsx
import React from "react";

interface PageProps {
  params: { assestId: string };
}

export default function ItemPage({ params }: PageProps) {
  return (
    <div>
      <h1>Assest Id: {params.assestId}</h1>
    </div>
  );
}
