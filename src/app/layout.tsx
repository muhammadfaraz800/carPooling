import type { Metadata, Viewport } from 'next';
import Providers from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'UniRide — University Carpooling',
  description: 'Fair-cost carpooling for university students. Share rides, split fuel costs, travel safe.',
  keywords: ['carpooling', 'university', 'ride sharing', 'COMSATS', 'students'],
  openGraph: {
    title: 'UniRide — University Carpooling',
    description: 'Fair-cost carpooling for university students',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#050505',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
