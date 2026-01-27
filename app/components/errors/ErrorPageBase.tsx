// Shared Error Page Base
// app/components/errors/ErrorPageBase.tsx

import Link from "next/link";
import Logo from "../common/Logo";

interface ErrorPageBaseProps {
code?: string;
title: string;
description: string;
actionLabel?: string;
actionHref?: string;
}


export default function ErrorPageBase({
code,
title,
description,
actionLabel = "Go Home",
actionHref = "/",
}: ErrorPageBaseProps) {
return (
<main className="flex flex-col min-h-screen bg-gray-50">
<header className="bg-white border-b">
<div className="flex items-center px-6 py-4 mx-auto max-w-7xl">
<Link href="/">
<Logo logo="EMFIXX" companyName="EmFixx" />
</Link>
</div>
</header>


<section className="flex flex-col items-center justify-center flex-1 px-6 text-center">
{code && (
<span className="mb-4 text-6xl font-extrabold text-[#00104c]">
{code}
</span>
)}
<h3 className="mb-3 text-3xl font-bold">{title}</h3>
<p className="max-w-md mb-8 text-gray-600">{description}</p>
<Link
href={actionHref}
className="rounded-full bg-[#00104c] px-6 py-3 font-semibold text-white transition hover:bg-blue-900"
>
{actionLabel}
</Link>
</section>


<footer className="py-6 text-sm text-center text-gray-500">
© {new Date().getFullYear()} EmFixx
</footer>
</main>
);
}