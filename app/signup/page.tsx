"use client";

import { Suspense } from "react";
import SignupPageContent from "./SignupPageContent";
import { Loader } from "app/components/ui";

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center"><Loader color="text-[#00104c]" size={80} /></div>}>
      <SignupPageContent />
    </Suspense>
  );
}
