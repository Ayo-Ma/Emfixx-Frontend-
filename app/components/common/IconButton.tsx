// "use client";

// import React from "react";

// interface IconButtonProps {
//   icon: React.ReactNode;
//   onClick?: () => void;
//   ariaLabel?: string;
//   className?: string;
// }

// const IconButton: React.FC<IconButtonProps> = ({
//   icon,
//   onClick,
//   ariaLabel,
//   className = "",
// }) => {
//   return (
//     <button
//       onClick={onClick}
//       aria-label={ariaLabel}
//       className={`relative transition rounded-full hover:bg-gray-100 ${className}`}
//     >
//       {icon}
//     </button>
//   );
// };

// export default IconButton;
"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface IconButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
  href?: string; // Optional navigation link
}

const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onClick,
  ariaLabel,
  className = "",
  href,
}) => {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick();
    if (href) router.push(href);
  };

  return (
    <button
      onClick={handleClick}
      aria-label={ariaLabel}
      className={`relative transition rounded-full hover:bg-gray-100 ${className}`}
    >
      {icon}
    </button>
  );
};

export default IconButton;

