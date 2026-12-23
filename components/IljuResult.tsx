'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownTrayIcon, ArrowUturnLeftIcon, ShareIcon } from '@heroicons/react/24/outline';
import { gmarket, yclover } from '@/app/fonts';
import { FORTUNE_YEAR, getFortuneByIlju, getFortuneImage, getFortunMsgByIlju } from '@/domain/fortune/fortune';
import { createResultImage, downloadResultImage } from '@/domain/fortune/result-image';
import FortunePickup from './FortunePickup';
import type { Ilju } from '@/domain/ilju/ilju.types';

export default function IljuResult({
  ilju,
  onReset,
}: {
  ilju: Ilju;
  onReset?: () => void;
}) {
  const fortune = getFortuneByIlju(ilju);
  const artworkUrl = getFortuneImage(fortune);
  const message = getFortunMsgByIlju(ilju);
  const [file, setFile] = useState<File>();
  const [imageError, setImageError] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    createResultImage({ ilju, fortune, message, artworkUrl, fontFamily: gmarket.style.fontFamily })
      .then((image) => { if (active) setFile(image); })
      .catch(() => { if (active) setImageError(true); });

    return () => { active = false; };
  }, [ilju, fortune, message, artworkUrl, attempt]);

  async function shareImage() {
    if (!file) return;
    const data = { files: [file] };
    if (!navigator.share || !navigator.canShare?.(data)) {
      downloadResultImage(file);
      setFeedback('이미지를 저장했어요. 원하는 앱에서 첨부해 보내세요.');
      return;
    }
    try {
      await navigator.share(data);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFeedback('공유 메뉴를 열지 못했어요. 이미지를 저장해서 보낼 수 있어요.');
    }
  }

  return (
    <main className={`fortune-desk fortune-result-desk${onReset ? ' fortune-reveal' : ''}`}>
      <div className='fortune-shell'>
        <header className='fortune-masthead'>
          <span>송송 점집</span>
          <span>{FORTUNE_YEAR} 정미년</span>
        </header>
        {onReset && (
          <div className='fortune-ritual' aria-hidden='true'>
            <div className='fortune-pouch'><span>福</span></div>
            <div className='fortune-fold' />
          </div>
        )}
        <article className='fortune-ticket' aria-labelledby='fortune-result-title'>
          <div className='fortune-ticket-art'>
            <Image src={artworkUrl} width={614} height={1087} alt={`${fortune} 부적`} unoptimized />
          </div>
          <div className='fortune-ticket-reading'>
            <p className='fortune-eyebrow'>{ilju} 일주의 점괘</p>
            <h1 id='fortune-result-title' className={`fortune-stamp ${yclover.className}`}>{fortune}</h1>
            <p className='fortune-reading'>{message}</p>
            <p className='fortune-ticket-note'>R11 송송문구 부스에서 실물 부적을 받아가세요.</p>
            {onReset && <FortunePickup ilju={ilju} />}
          </div>
        </article>
        <footer className='fortune-actions'>
          <button
            className='fortune-button'
            type='button'
            disabled={!file && !imageError}
            onClick={() => {
              if (file) downloadResultImage(file);
              else {
                setImageError(false);
                setAttempt((value) => value + 1);
              }
            }}>
            <ArrowDownTrayIcon aria-hidden='true' /> {imageError ? '이미지 다시 만들기' : '이미지 저장'}
          </button>
          <button className='fortune-button fortune-button-outline' type='button' disabled={!file} onClick={shareImage}>
            <ShareIcon aria-hidden='true' /> 이미지 공유
          </button>
          {onReset ? (
            <button type='button' className='fortune-reset' onClick={onReset}>
              <ArrowUturnLeftIcon aria-hidden='true' /> 다시 뽑기
            </button>
          ) : (
            <Link href='/' className='fortune-reset'>
              <ArrowUturnLeftIcon aria-hidden='true' /> 다시 뽑기
            </Link>
          )}
        </footer>
        <p className='fortune-feedback' role='status'>
          {imageError ? '결과 이미지를 만들지 못했어요.' : feedback}
        </p>
      </div>
    </main>
  );
}
