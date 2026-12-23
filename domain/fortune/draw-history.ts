import { ILJU_60 } from '../ilju/ilju.constants';
import type { Ilju } from '../ilju/ilju.types';

const KEY_PREFIX = 'songsong-fortune:draw:';

export const AGE_GROUPS = [
  '10세 미만', '10대', '20대', '30대', '40대', '50대', '60대', '70대', '80세 이상', '미기록',
] as const;

type AgeGroup = (typeof AGE_GROUPS)[number];

export type DrawRecord = {
  drawnAt: string;
  ilju: Ilju;
  ageGroup: AgeGroup;
};

export function recordDraw(ilju: Ilju, year: number, month: number, day: number): void {
  const now = new Date();
  const drawnAt = now.toISOString();
  const birthdayHasPassed =
    now.getMonth() + 1 > month ||
    (now.getMonth() + 1 === month && now.getDate() >= day);
  const age = now.getFullYear() - year - Number(!birthdayHasPassed);
  const ageGroup = age < 0 ? '미기록' : AGE_GROUPS[Math.min(Math.floor(age / 10), 8)];
  const id = crypto.randomUUID?.() ?? Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, '0'),
  ).join('');
  const key = KEY_PREFIX + id;
  localStorage.setItem(key, JSON.stringify({ drawnAt, ilju, ageGroup }));
}

export function readDrawHistory(): DrawRecord[] {
  const records: DrawRecord[] = [];

  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(KEY_PREFIX)) continue;

    const stored = localStorage.getItem(key);
    if (!stored) continue;

    try {
      const record: Partial<DrawRecord> | null = JSON.parse(stored);
      if (
        record &&
        typeof record.drawnAt === 'string' &&
        Number.isFinite(Date.parse(record.drawnAt)) &&
        typeof record.ilju === 'string' &&
        ILJU_60.includes(record.ilju)
      ) {
        const ageGroup = record.ageGroup && AGE_GROUPS.includes(record.ageGroup)
          ? record.ageGroup
          : '미기록';
        records.push({ drawnAt: record.drawnAt, ilju: record.ilju, ageGroup });
      }
    } catch {
      // 손상된 항목이 있어도 나머지 기록은 읽는다.
    }
  }

  return records.sort((a, b) => Date.parse(b.drawnAt) - Date.parse(a.drawnAt));
}

export function downloadDrawHistory(records: DrawRecord[]): void {
  const rows = records.map(({ drawnAt, ilju, ageGroup }) => {
    return `${new Date(drawnAt).toISOString()},${ilju},${ageGroup}`;
  });
  const csv = ['뽑은 시각 (UTC),일주,연령대', ...rows].join('\r\n');
  const file = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `songsong-fortune-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
