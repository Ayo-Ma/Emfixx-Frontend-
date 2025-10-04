"use client";

import Image from "next/image";
import Link from "next/link";
import { Montserrat } from "next/font/google";

const montSerrat = Montserrat({
  subsets: ["latin"],
  weight: ["700"], // choose weights you need
});

type AuthBackgroundProps = {
  children?: React.ReactNode;
  imageSrc?: string;        // Background image
  logo?: string | React.ReactNode; // Logo (text, image path, or component)
  companyName?: string;
};

export default function AuthSidebar({
  children,
  imageSrc = "/sidebar.jpg",
  logo = "EMFIXX", // default to image logo
  companyName = "MyApp",
}: AuthBackgroundProps) {
  return (
    <div className="hidden lg:flex lg:flex-col lg:justify-between lg:w-[400] text-white p-5 relative overflow-hidden">
      {/* Background Image */}
      <Image
        src={imageSrc}
        alt="Background"
        fill
        className="object-cover opacity-90"
        priority
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Logo */}
      <div className="relative z-10">
        <Link href="/" className="inline-block">
          {typeof logo === "string" ? (
            logo.endsWith(".png") || logo.endsWith(".jpg") || logo.endsWith(".svg") ? (
              <Image
                src={logo}
                alt={`${companyName} logo`}
                width={120}
                height={40}
                priority
              />
            ) : (
              <span className={`${montSerrat.className} text-3xl font-bold`}>{logo}</span>
            )
          ) : (
            logo
          )}
        </Link>
      </div>

      {/* Optional Extra Content */}
      {children && <div className="relative z-10">{children}</div>}

      {/* Footer */}
      <footer className="relative z-10 text-sm text-gray-300">
    <h3 className="mb-10 font-regular">
      Effortlessly manage your team and operation
    </h3>
    <p className="mt-2">
      By using this app, you agree to our
      </p>
      <p className="mt-2">{" "}
      <Link href="/terms" className="underline">
        Terms
      </Link>{" "}
      &{" "}
      <Link href="/privacy" className="underline">
        Privacy Policy
      </Link>
      .
    </p>
    <p className="mt-2">&copy; {new Date().getFullYear()} Emfixx. All rights reserved.</p>
  </footer>
    </div>
  );
}
