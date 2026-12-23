'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';
import { FORTUNE_SITE_ORIGIN } from '@/domain/fortune/fortune';
import type { Ilju } from '@/domain/ilju/ilju.types';

export default function FortunePickup({ ilju }: { ilju: Ilju }) {
  const url = new URL(`/fortune/${encodeURIComponent(ilju)}`, FORTUNE_SITE_ORIGIN).href;
  const [qr, setQr] = useState<string>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, { width: 320, margin: 4, errorCorrectionLevel: 'M' })
      .then((image) => { if (active) setQr(image); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [url]);

  return (
    <aside className='fortune-pickup-panel' aria-label='휴대폰으로 운세 받기'>
      <div>
        <h2>내 휴대폰으로 점괘 받기</h2>
        <p>카메라로 QR을 찍어 점괘를 열고 <strong>이미지 저장</strong>을 누르세요.</p>
        {error && <a href={url} target='_blank' rel='noreferrer'>점괘 주소 열기</a>}
      </div>
      {qr && <Image src={qr} alt='이 점괘를 휴대폰에서 여는 QR 코드' width={160} height={160} unoptimized />}
    </aside>
  );
}
