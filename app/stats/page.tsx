'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AGE_GROUPS,
  downloadDrawHistory,
  readDrawHistory,
  type DrawRecord,
} from '@/domain/fortune/draw-history';
import { ILJU_60 } from '@/domain/ilju/ilju.constants';
import type { Ilju } from '@/domain/ilju/ilju.types';

type History = DrawRecord[] | 'unavailable' | null;

const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

export default function StatsPage() {
  const [history, setHistory] = useState<History>(null);

  useEffect(() => {
    function refreshHistory() {
      try {
        setHistory(readDrawHistory());
      } catch {
        setHistory('unavailable');
      }
    }

    const initialRead = window.setTimeout(refreshHistory, 0);
    window.addEventListener('storage', refreshHistory);
    window.addEventListener('pageshow', refreshHistory);
    return () => {
      window.clearTimeout(initialRead);
      window.removeEventListener('storage', refreshHistory);
      window.removeEventListener('pageshow', refreshHistory);
    };
  }, []);

  const records = Array.isArray(history) ? history : [];
  const counts = new Map<Ilju, number>();
  const ageCounts = new Map<DrawRecord['ageGroup'], number>();
  for (const { ilju, ageGroup } of records) {
    counts.set(ilju, (counts.get(ilju) ?? 0) + 1);
    ageCounts.set(ageGroup, (ageCounts.get(ageGroup) ?? 0) + 1);
  }
  const rankedIlju = ILJU_60
    .filter((ilju) => counts.has(ilju))
    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));

  return (
    <main className='mx-auto min-h-screen max-w-2xl bg-white px-6 py-12 text-[#1F3C88]'>
      <Link href='/' className='underline'>운세 화면으로</Link>
      <h1 className='mt-8 text-3xl font-bold'>운세 뽑기 통계</h1>
      <p className='mt-3 text-sm text-gray-700'>
        이 브라우저에 저장된 기록입니다. 화면에는 기기의 현지 시각으로 표시해요.
      </p>

      {history === null && <p className='mt-6' role='status'>기록을 불러오는 중이에요.</p>}
      {history === 'unavailable' && (
        <p className='mt-6' role='alert'>브라우저에 저장된 기록을 열 수 없어요.</p>
      )}
      {Array.isArray(history) && (
        <>
          <div className='mt-6 flex flex-wrap items-center justify-between gap-4'>
            <p className='text-xl font-bold'>총 뽑기 {records.length.toLocaleString('ko-KR')}회</p>
            <button
              type='button'
              onClick={() => downloadDrawHistory(records)}
              disabled={records.length === 0}
              className='rounded-lg bg-[#1F3C88] px-4 py-3 text-white disabled:opacity-40'>
              CSV 백업
            </button>
          </div>

          {records.length === 0 ? (
            <p className='mt-8 text-gray-700'>아직 저장된 운세 뽑기 기록이 없어요.</p>
          ) : (
            <>
              <h2 className='mt-8 text-xl font-bold'>일주별 횟수</h2>
              <dl className='mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3'>
                {rankedIlju.map((ilju) => (
                  <div key={ilju} className='flex justify-between rounded-md bg-[#EEF6E9] px-3 py-2'>
                    <dt>{ilju}</dt>
                    <dd>{counts.get(ilju)}회</dd>
                  </div>
                ))}
              </dl>

              <h2 className='mt-8 text-xl font-bold'>연령대별 횟수</h2>
              <dl className='mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3'>
                {AGE_GROUPS.filter((ageGroup) => ageCounts.has(ageGroup)).map((ageGroup) => (
                  <div key={ageGroup} className='flex justify-between rounded-md bg-[#EEF6E9] px-3 py-2'>
                    <dt>{ageGroup}</dt>
                    <dd>{ageCounts.get(ageGroup)}회</dd>
                  </div>
                ))}
              </dl>

              <h2 className='mt-8 text-xl font-bold'>최근 기록</h2>
              <ul className='mt-3 divide-y divide-gray-200'>
                {records.slice(0, 20).map(({ drawnAt, ilju, ageGroup }, index) => (
                  <li key={`${drawnAt}-${index}`} className='flex justify-between gap-3 py-2'>
                    <time dateTime={drawnAt}>{timeFormat.format(new Date(drawnAt))}</time>
                    <span>{ilju} · {ageGroup}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </main>
  );
}
