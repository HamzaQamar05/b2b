import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Taplr MVP', description: 'QR/NFC customer flow platform MVP' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
