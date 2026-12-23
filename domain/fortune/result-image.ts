import { FORTUNE_YEAR } from './fortune';
import type { FortuneKind } from './fortune.types';
import type { Ilju } from '../ilju/ilju.types';

type ResultImage = {
  ilju: Ilju;
  fortune: FortuneKind;
  message: string;
  artworkUrl: string;
  fontFamily: string;
};

export async function createResultImage({
  ilju, fortune, message, artworkUrl, fontFamily,
}: ResultImage): Promise<File> {
  const artwork = new Image();
  artwork.src = artworkUrl;
  await Promise.all([artwork.decode(), document.fonts.load(`500 30px ${fontFamily}`)]);
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable');

  ctx.fillStyle = '#192d26';
  ctx.fillRect(0, 0, 900, 1200);
  ctx.fillStyle = '#fbf5e8';
  ctx.fillRect(34, 34, 832, 1132);
  ctx.strokeStyle = '#ad624d';
  ctx.lineWidth = 2;
  ctx.strokeRect(55, 55, 790, 1090);
  ctx.textAlign = 'center';

  function text(value: string, y: number, size: number, color = '#23392f') {
    ctx!.fillStyle = color;
    ctx!.font = `500 ${size}px ${fontFamily}`;
    ctx!.fillText(value, 450, y);
  }

  text(`송송 점집  ·  ${FORTUNE_YEAR} 정미년`, 113, 27);
  text(`${ilju} 일주`, 177, 32);
  text(fortune, 253, 65, '#9b3d2f');
  const artworkHeight = 485;
  const artworkWidth = artworkHeight * artwork.naturalWidth / artwork.naturalHeight;
  ctx.drawImage(artwork, (900 - artworkWidth) / 2, 290, artworkWidth, artworkHeight);

  ctx.font = `500 28px ${fontFamily}`;
  const lines = message.split('\n').flatMap((paragraph) => {
    const wrapped: string[] = [];
    let line = '';
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > 700) {
        wrapped.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    return [...wrapped, line];
  });
  lines.forEach((line, index) => text(line, 835 + index * 41, 28));
  text('송송문구', 1105, 22);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('PNG export failed'));
        return;
      }
      resolve(new File([blob], `송송점집-${FORTUNE_YEAR}-${ilju}-${fortune}.png`, { type: 'image/png' }));
    }, 'image/png');
  });
}

export function downloadResultImage(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
