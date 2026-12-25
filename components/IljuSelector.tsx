'use client';

import { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { yclover } from '@/app/fonts';
import { recordDraw } from '@/domain/fortune/draw-history';
import { FORTUNE_YEAR } from '@/domain/fortune/fortune';
import { calculateIlju } from '@/domain/ilju/ilju.calculate';
import type { Ilju } from '@/domain/ilju/ilju.types';
import BirthDatePicker from './BirthDatePicker';
import SongsongLogo from './SongsongLogo';
import theme from './FortuneTheme.module.css';

const subscribeToClock = () => () => {};
const getCurrentYear = () => new Date().getFullYear();
const getInitialYear = () => FORTUNE_YEAR;

export default function IljuSelector({ setIlju }: { setIlju: (ilju: Ilju) => void }) {
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState(0);
  const [day, setDay] = useState(0);
  const [storageError, setStorageError] = useState(false);
  const currentYear = useSyncExternalStore(subscribeToClock, getCurrentYear, getInitialYear);
  const lastDay = year && month ? new Date(year, month, 0).getDate() : 31;
  const isValid = Boolean(
    year && month && day && day <= lastDay && new Date(year, month - 1, day) <= new Date(),
  );

  function updateDate(nextYear: number, nextMonth: number) {
    setYear(nextYear);
    setMonth(nextMonth);
    if (nextYear && nextMonth && day > new Date(nextYear, nextMonth, 0).getDate()) {
      setDay(0);
    }
  }

  return (
    <main className={`fortune-desk fortune-cta-desk ${theme.desk}`}>
      <div className='fortune-marquee fortune-marquee-top' aria-label='2027 신년운세 무료로 보고 가세요'>
        <div className='fortune-marquee-track' aria-hidden='true'>
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index}>✦ 2027 신년운세 무료 ✦ 무료로 보고 가세요 ✦</span>
          ))}
        </div>
      </div>
      <link rel='preload' as='image' href='/images/fortune-pouch.webp' />
      <div className='fortune-shell'>
        <section className='fortune-spread'>
          <div className='fortune-illustration'>
            <span className='fortune-orbit' aria-hidden='true' />
            <Image
              src='/images/intro.png'
              alt='네잎클로버를 들고 손님을 맞이하는 송송 운세 캐릭터'
              width={1262}
              height={1313}
              priority
              unoptimized
            />
          </div>
          <div className='fortune-intake'>
            <p className='fortune-eyebrow'>{FORTUNE_YEAR} 정미년 운세</p>
            <h1 className={yclover.className}>송송 운세</h1>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!isValid) return;
                const ilju = calculateIlju(year, month, day);
                try {
                  recordDraw(ilju, year, month, day);
                  setIlju(ilju);
                } catch {
                  setStorageError(true);
                }
              }}>
              <fieldset>
                <legend>생년월일 <span>(양력)</span></legend>
                <div className='fortune-date'>
                  <BirthDatePicker
                    unit='년'
                    value={year}
                    options={Array.from({ length: 101 }, (_, i) => currentYear - i)}
                    onChange={(value) => updateDate(value, month)}
                  />
                  <BirthDatePicker
                    unit='월'
                    value={month}
                    options={Array.from({ length: 12 }, (_, i) => i + 1)}
                    onChange={(value) => updateDate(year, value)}
                  />
                  <BirthDatePicker
                    unit='일'
                    value={day}
                    options={Array.from({ length: lastDay }, (_, i) => i + 1)}
                    onChange={setDay}
                  />
                </div>
              </fieldset>
              <button className='fortune-button fortune-draw' type='submit' disabled={!isValid}>
                운세 뽑기 <ArrowRightIcon aria-hidden='true' />
              </button>
              {storageError && <p className='fortune-error' role='alert'>운세 기록을 저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.</p>}
            </form>
          </div>
        </section>
        <div className='mt-4 flex justify-center'>
          <Link href='/stats' className='rounded-full border border-[#25372a]/30 bg-[#fffdf4]/90 px-4 py-2 text-sm font-semibold text-[#25372a] underline underline-offset-4'>
            운세 뽑기 통계 · CSV 백업
          </Link>
        </div>
        <SongsongLogo />
      </div>
      <div className='fortune-marquee fortune-marquee-bottom' aria-label='나의 새해 운세는? 지금 바로 뽑아보세요'>
        <div className='fortune-marquee-track' aria-hidden='true'>
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index}>🍀 나의 새해 운세는? ✦ 지금 바로 뽑아보세요! ✦</span>
          ))}
        </div>
      </div>
    </main>
  );
}
