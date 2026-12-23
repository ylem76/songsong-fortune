'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownTrayIcon, ArrowUturnLeftIcon, ShareIcon } from '@heroicons/react/24/outline';
import { yclover } from '@/app/fonts';
import { FORTUNE_SITE_ORIGIN, FORTUNE_YEAR, getFortuneByIlju, getFortuneImage, getFortunMsgByIlju } from '@/domain/fortune/fortune';
import { getResultImageName, getResultImagePath } from '@/domain/fortune/result-image';
import FortunePickup from './FortunePickup';
import type { Ilju } from '@/domain/ilju/ilju.types';

export default function IljuResult({ ilju, onReset }: { ilju: Ilju; onReset?: () => void }) {
  const fortune = getFortuneByIlju(ilju);
  const imagePath = getResultImagePath(ilju);
  const imageName = getResultImageName(ilju, fortune);
  const [shareFile, setShareFile] = useState<File>();
  const [feedback, setFeedback] = useState('');
  const [showInviteLink, setShowInviteLink] = useState(false);

  useEffect(() => {
    if (onReset || !navigator.share || !navigator.canShare || typeof File === 'undefined') return;
    const abort = new AbortController();
    fetch(imagePath, { signal: abort.signal })
      .then(async (response) => {
        if (!response.ok || !response.headers.get('Content-Type')?.startsWith('image/png')) return;
        const blob = await response.blob();
        const file = new File([blob], imageName, { type: 'image/png' });
        if (!abort.signal.aborted && navigator.canShare({ files: [file] })) setShareFile(file);
      })
      .catch(() => { /* The direct download remains available. */ });
    return () => abort.abort();
  }, [imagePath, imageName, onReset]);

  async function shareImage() {
    if (!shareFile) return;
    try {
      await navigator.share({ files: [shareFile] });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFeedback('공유 메뉴를 열지 못했어요. 이미지를 저장해서 보낼 수 있어요.');
    }
  }

  async function inviteFriend() {
    setFeedback('');
    setShowInviteLink(false);
    if (navigator.share) {
      try {
        await navigator.share({
          title: '송송 점집',
          text: '너도 송송 점집에서 2027년 운세 뽑아 봐!',
          url: FORTUNE_SITE_ORIGIN,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(FORTUNE_SITE_ORIGIN);
      setFeedback('송송 점집 링크를 복사했어요.');
    } catch {
      setShowInviteLink(true);
    }
  }

  return (
    <main className={`fortune-desk fortune-result-desk ${onReset ? 'fortune-reveal fortune-kiosk-result' : 'fortune-phone-result'}`}>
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
        <div className='fortune-result-layout'>
          <article className='fortune-ticket' aria-labelledby='fortune-result-title'>
            <div className='fortune-ticket-art'>
              <Image src={getFortuneImage(fortune)} width={614} height={1087} alt={`${fortune} 부적`} unoptimized />
            </div>
            <div className='fortune-ticket-reading'>
              <p className='fortune-eyebrow'>{ilju} 일주의 점괘</p>
              <h1 id='fortune-result-title' className={`fortune-stamp ${yclover.className}`}>{fortune}</h1>
              <p className='fortune-reading'>{getFortunMsgByIlju(ilju)}</p>
              {onReset && <p className='fortune-ticket-note'>J45 송송문구 부스에서 실물 부적을 받아가세요.</p>}
            </div>
          </article>
          {onReset && <FortunePickup ilju={ilju} />}
        </div>
        <footer className='fortune-actions'>
          <a className='fortune-button fortune-save' href={imagePath} download={imageName}>
            <ArrowDownTrayIcon aria-hidden='true' /> 이미지 저장
          </a>
          {shareFile && (
            <button className='fortune-button fortune-button-outline' type='button' onClick={shareImage}>
              <ShareIcon aria-hidden='true' /> 이미지 공유
            </button>
          )}
          {!onReset && (
            <button className='fortune-button fortune-button-outline' type='button' onClick={inviteFriend}>
              <ShareIcon aria-hidden='true' /> 친구에게 추천
            </button>
          )}
          {onReset ? (
            <button type='button' className='fortune-reset' onClick={onReset}>
              <ArrowUturnLeftIcon aria-hidden='true' /> 다시 뽑기
            </button>
          ) : (
            <Link href='/' className='fortune-reset'>나도 운세 뽑기</Link>
          )}
        </footer>
        <p className='fortune-feedback' role='status'>
          {feedback}
          {showInviteLink && (
            <>친구에게 보낼 링크 <a href={FORTUNE_SITE_ORIGIN}>{FORTUNE_SITE_ORIGIN}</a></>
          )}
        </p>
      </div>
    </main>
  );
}
