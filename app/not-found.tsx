// ==============================
// 404 – Not Found
// app/not-found.tsx

import ErrorPageBase from "app/components/errors/ErrorPageBase";

export default function NotFound() {
return (
<ErrorPageBase
code="404"
title="Page Not Found"
description="The page you are looking for does not exist or has been moved."
/>
);
}