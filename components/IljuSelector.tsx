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
    <main className='fortune-desk'>
      <div className='fortune-shell'>
        <header className='fortune-masthead'>
          <span>송송문구</span>
          <Link href='/stats'>운세 뽑기 통계</Link>
        </header>
        <section className='fortune-spread'>
          <div className='fortune-illustration'>
            <span className='fortune-orbit' aria-hidden='true' />
            <Image
              src='/images/intro.png'
              alt='클로버를 들고 손님을 맞이하는 송송 점집 캐릭터'
              width={1262}
              height={1313}
              priority
              unoptimized
            />
          </div>
          <div className='fortune-intake'>
            <p className='fortune-eyebrow'>{FORTUNE_YEAR} 정미년 운세</p>
            <h1 className={yclover.className}>송송 점집</h1>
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
                  <select aria-label='출생 연도' value={year} onChange={(e) => updateDate(Number(e.target.value), month)}>
                    <option value={0}>연도</option>
                    {Array.from({ length: 101 }, (_, i) => currentYear - i).map((value) => (
                      <option key={value} value={value}>{value}년</option>
                    ))}
                  </select>
                  <select aria-label='출생 월' value={month} onChange={(e) => updateDate(year, Number(e.target.value))}>
                    <option value={0}>월</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((value) => (
                      <option key={value} value={value}>{value}월</option>
                    ))}
                  </select>
                  <select aria-label='출생 일' value={day} onChange={(e) => setDay(Number(e.target.value))}>
                    <option value={0}>일</option>
                    {Array.from({ length: lastDay }, (_, i) => i + 1).map((value) => (
                      <option key={value} value={value}>{value}일</option>
                    ))}
                  </select>
                </div>
              </fieldset>
              <button className='fortune-button fortune-draw' type='submit' disabled={!isValid}>
                운세 뽑기 <ArrowRightIcon aria-hidden='true' />
              </button>
              {storageError && <p className='fortune-error' role='alert'>운세 기록을 저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.</p>}
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
