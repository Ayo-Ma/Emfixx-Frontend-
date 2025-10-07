"use client";

import Image from "next/image";
import Link from "next/link";
import { Montserrat } from "next/font/google";

const montSerrat = Montserrat({
  subsets: ["latin"],
  weight: ["700"],
});

interface LogoProps {
  logo?: string | React.ReactNode;
  companyName?: string;
  width?: number;
  height?: number;
  className?: string;
}

export default function Logo({
  logo = "EMFIXX",
  companyName = "Emfixx",
  width = 120,
  height = 40,
  className = "",
}: LogoProps) {
  return (
    <Link href="/" className={`inline-block ${className}`}>
      {typeof logo === "string" ? (
        logo.endsWith(".png") || logo.endsWith(".jpg") || logo.endsWith(".svg") ? (
          <Image
            src={logo}
            alt={`${companyName} logo`}
            width={width}
            height={height}
            priority
          />
        ) : (
          <span className={`${montSerrat.className} text-3xl font-bold`}>
            {logo}
          </span>
        )
      ) : (
        logo
      )}
    </Link>
  );
}
