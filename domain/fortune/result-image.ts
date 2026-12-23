import { FORTUNE_YEAR } from './fortune';
import type { FortuneKind } from './fortune.types';
import type { Ilju } from '../ilju/ilju.types';

export function getResultImagePath(ilju: Ilju): string {
  return `/fortune/${encodeURIComponent(ilju)}/download`;
}

export function getResultImageName(ilju: Ilju, fortune: FortuneKind): string {
  return `송송점집-${FORTUNE_YEAR}-${ilju}-${fortune}.png`;
}
