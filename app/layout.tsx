import type {Metadata} from 'next';
import { Inter, Montserrat } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600'],
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'One Stop Solution | Expert Waterproofing & Civil Construction Bangalore',
  description: 'Authorized Nerolac Waterproofing Partner Serving Residential & Commercial Properties Across Bangalore. Get Up to 10 Years Warranty.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable} scroll-smooth`}>
      <body suppressHydrationWarning className="bg-[#f8f9ff] text-[#0b1c30]">
        {children}
      </body>
    </html>
  );
}
