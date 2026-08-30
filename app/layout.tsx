import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MatchForge | Road to DevCon IIITN Edition',
  description:
    'Competitive on-chain gaming infrastructure powered by ERC-4337 Smart Accounts and programmable session keys.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen flex flex-col justify-between">
        {children}
      </body>
    </html>
  );
}
