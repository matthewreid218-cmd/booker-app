import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth/demo-auth';
import { ParishProvider } from '@/lib/parish/context';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { InstallPrompt } from '@/components/InstallPrompt';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';

export const metadata: Metadata = {
  title: 'Booker — We Get The Job Done',
  description:
    'Need it done? Book it with Booker. Laundry pickup, home services, property care and trusted local professionals from one simple platform.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Booker',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#164BDB',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-booker-white text-booker-charcoal font-body antialiased min-h-screen flex flex-col">
        <AuthProvider>
          <ParishProvider>
            <ServiceWorkerRegister />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <InstallPrompt />
            <FloatingWhatsApp />
          </ParishProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
