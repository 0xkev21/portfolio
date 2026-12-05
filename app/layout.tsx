import type { Metadata } from 'next';
import { IBM_Plex_Sans } from 'next/font/google';
import './globals.css';
import { MotionConfig } from 'motion/react';
import Header from './components/Header';
import Footer from './components/Footer';
import { Analytics } from '@vercel/analytics/next';

const IBMPlexSans = IBM_Plex_Sans({
  variable: '--font-ibm-plex-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://hellokev.me'),
  icons: '/favicon.ico',
  title: { default: "Kev's Portfolio", template: '%s | Kev' },
  description:
    'Portfolio of Kev, a Full-Stack Developer based in Mandalay, Myanmar. Shipping reliable products across web, mobile, and desktop with Next.js, React, React Native, Tauri, and SQL.',
  keywords: [
    'Kev',
    'Web Developer',
    'Full-Stack Developer',
    'Software Engineer',
    'Next.js',
    'React',
    'Mandalay',
    'Myanmar',
    'Portfolio',
  ],
  authors: [{ name: 'Kev' }],
  creator: 'Kev',
  openGraph: {
    title: 'Kev | Full-Stack Developer',
    description:
      'Explore my projects, skills, and experience shipping across web, mobile, and desktop.',
    url: 'https://hellokev.me',
    siteName: "Kev's Portfolio",
    images: [
      {
        url: 'https://hellokev.me/profile.jpeg',
        width: 1200,
        height: 630,
        alt: 'Kev | Full-Stack Developer',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kev | Full-Stack Developer',
    description:
      'Portfolio of Kev, a Full-Stack Developer building across web, mobile, and desktop.',
    images: ['https://hellokev.me/profile.jpeg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${IBMPlexSans.variable} h-full antialiased overflow-x-clip`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col overflow-x-clip">
        <MotionConfig reducedMotion="user">
          <Header />
          <div className="mt-12 min-w-0 w-full overflow-x-clip">{children}</div>
          <Analytics />
          <Footer />
        </MotionConfig>
      </body>
    </html>
  );
}
