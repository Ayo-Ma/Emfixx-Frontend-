'use client';
import { usePathname } from 'next/navigation';

export default function Breadcrumbs() {
  const path = usePathname().split('/').filter(Boolean);
  return <div className='p-4 text-sm text-gray-600'>{path.join(' / ')}</div>;
}
