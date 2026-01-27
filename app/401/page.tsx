// ==============================
// 401 – Unauthorized
// app/401/page.tsx

import ErrorPageBase from "app/components/errors/ErrorPageBase";



export default function UnauthorizedPage() {
return (
<ErrorPageBase
code="401"
title="Unauthorized"
description="You need to be logged in to access this page."
actionLabel="Login"
actionHref="/auth/login"
/>
);
}