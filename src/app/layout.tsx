import React from 'react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <body>
        <div className='flex'>
          {/* Sidebar will go here */}
          <main className='flex-1'>{children}</main>
        </div>
      </body>
    </html>
  );
}
