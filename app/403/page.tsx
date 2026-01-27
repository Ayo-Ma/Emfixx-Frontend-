// ==============================
// 403 – Forbidden
// app/403/page.tsx

import ErrorPageBase from "app/components/errors/ErrorPageBase";




export default function ForbiddenPage() {
return (
<ErrorPageBase
code="403"
title="Access Denied"
description="You do not have permission to view this resource."
/>
);
}