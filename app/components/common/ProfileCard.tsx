"use client";

import React from "react";
import Image from "next/image";

interface ProfileCardProps {
  name: string;
  subtitle?: string;
  imageSrc: string;
  collapsed?: boolean;
  className?: string;
}

const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  subtitle,
  imageSrc,
  collapsed = false,
  className = "",
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Image
        src={imageSrc}
        alt={name}
        width={40}
        height={40}
        className="object-cover rounded-full"
      />
      {!collapsed && (
        <div>
          <p className="text-sm font-semibold leading-tight text-white">
            {name}
          </p>
          {subtitle && (
            <p className="text-xs text-white/60">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileCard;
