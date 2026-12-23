import { FORTUNE_SITE_ORIGIN, FORTUNE_YEAR } from '@/domain/fortune/fortune';
import type { Metadata } from 'next';
import './globals.css';
import { yclover, gmarket } from './fonts';
import { SWRegister } from '@/components/SWRegister';
import clsx from 'clsx';
import Script from 'next/script';

export const metadata: Metadata = {
  metadataBase: new URL(FORTUNE_SITE_ORIGIN),
  title: `송송문구 ${FORTUNE_YEAR}년 운세 보러오세요`,
  description: `${FORTUNE_YEAR}년 나의 대박 운세가 무엇인지 알아봐요`,
  icons: {
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: `송송문구 ${FORTUNE_YEAR}년 운세 보러오세요`,
    description: `${FORTUNE_YEAR}년 일주 계산을 통해 나의 대박운세가 무엇인지 알아봐요`,
    url: FORTUNE_SITE_ORIGIN,
    type: 'website',
    images: [
      {
        url: '/og-2027.png',
        width: 1200,
        height: 630,
        alt: `${FORTUNE_YEAR}년 운세 보러오세요`,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='ko'>
      <body className={clsx(yclover.className, gmarket.className)}>
        <Script id='ga4-init' strategy='afterInteractive'>{`window.dataLayer = window.dataLayer || []; window.gtag = function(){window.dataLayer.push(arguments);}; window.gtag('js', new Date()); window.gtag('config', 'G-VGYWFXRX3D');`}</Script>
        <Script src='https://www.googletagmanager.com/gtag/js?id=G-VGYWFXRX3D' strategy='afterInteractive' />
        <SWRegister />
        {children}
      </body>
    </html>
  );
}
