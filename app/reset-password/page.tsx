"use client";

import { Suspense } from "react";
import ResetPasswordPageInner from "./ResetPasswordPageInner";
import { Loader } from "app/components/ui";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center"><Loader color="text-[#00104c]" size={80} /></div>}>
      <ResetPasswordPageInner />
    </Suspense>
  );
}
