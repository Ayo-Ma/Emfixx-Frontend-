import React from "react";

interface ListItemProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const ListItem: React.FC<ListItemProps> = ({ title, description, icon, action }) => (
  <div className="flex justify-between items-center p-3 border-b">
    <div className="flex items-center gap-3">
      {icon}
      <div>
        <p className="font-medium">{title}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
    </div>
    {action}
  </div>
);
