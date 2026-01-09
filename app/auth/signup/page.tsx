"use client";

import { Suspense } from "react";
import SignupPageContent from "./SignupPageContent";
import { Loader } from "app/components/ui";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupPageContent />
    </Suspense>
  );
}
