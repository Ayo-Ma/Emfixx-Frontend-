// ==============================
// 500 – Server Error
// app/error.tsx


"use client";

import ErrorPageBase from "./components/errors/ErrorPageBase";

export default function GlobalError() {
return (
<ErrorPageBase
code="500"
title="Server Error"
description="Something went wrong on our side. Please try again later."
/>
);
}