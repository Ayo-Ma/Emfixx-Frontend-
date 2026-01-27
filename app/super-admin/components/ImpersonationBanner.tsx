'use client';

export default function ImpersonationBanner() {
  const impersonating = false;
  if (!impersonating) return null;

  return (
    <div className='bg-yellow-100 text-yellow-900 p-3 text-center'>
      You are viewing this organization in read-only mode
    </div>
  );
}
