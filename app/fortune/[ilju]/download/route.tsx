import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { FORTUNE_YEAR, getFortuneByIlju, getFortuneImage, getFortuneColors, getFortunMsgByIlju } from '@/domain/fortune/fortune';
import { getResultImageName } from '@/domain/fortune/result-image';
import { ILJU_60 } from '@/domain/ilju/ilju.constants';
import type { Ilju } from '@/domain/ilju/ilju.types';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return ILJU_60.map((ilju) => ({ ilju }));
}

// The bundled display font has no space glyph. Use flex spacing between words.
function words(value: string) {
  return value.split(/\s+/).map((word, index) => <span key={index}>{word}</span>);
}

export async function GET(_request: Request, { params }: { params: Promise<{ ilju: string }> }) {
  const { ilju: value } = await params;
  const ilju = decodeURIComponent(value) as Ilju;
  if (!ILJU_60.includes(ilju)) return new Response(null, { status: 404 });

  const fortune = getFortuneByIlju(ilju);
  const colors = getFortuneColors(fortune);
  const [font, titleFont, artwork, logo] = await Promise.all([
    readFile(join(process.cwd(), 'app/fonts/GmarketSansMedium.woff')),
    readFile(join(process.cwd(), 'app/fonts/YClover-Bold.otf')),
    readFile(join(process.cwd(), 'public', getFortuneImage(fortune))),
    readFile(join(process.cwd(), 'public/songsong-wordmark-cream.svg')),
  ]);
  const logoBase64 = Buffer.from(logo.toString('utf8').replace('#f0dec0', '#ffffff')).toString('base64');
  const filename = encodeURIComponent(getResultImageName(ilju, fortune));

  return new ImageResponse(
    (
      <div style={{
        display: 'flex', width: '100%', height: '100%', padding: 34,
        background: colors.title, color: '#040000', fontFamily: 'Gmarket',
      }}>
        <div style={{ display: 'flex', flex: 1, padding: 20, background: '#ffffff' }}>
          <div style={{
            display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center',
            border: `2px solid ${colors.accent}`, paddingTop: 31,
          }}>
            <div style={{ display: 'flex', gap: 9, fontSize: 27 }}>{words(`송송 점집 ${FORTUNE_YEAR} 정미년`)}</div>
            <div style={{ display: 'flex', gap: 10, color: colors.title, fontSize: 32, marginTop: 22 }}>{words(`${ilju} 일주`)}</div>
            <div style={{ fontFamily: 'YClover', fontWeight: 700, fontSize: 65, color: colors.title, marginTop: 5 }}>{fortune}</div>
            {/* ImageResponse embeds the local artwork in the generated PNG. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/png;base64,${artwork.toString('base64')}`}
              alt=''
              width={274}
              height={485}
              style={{ marginTop: 26 }}
            />
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              width: 700, fontSize: 28, marginTop: 29, lineHeight: 1.45, textAlign: 'center',
            }}>
              {getFortunMsgByIlju(ilju).split('\n').map((line) => (
                <div key={line} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 7 }}>
                  {words(line)}
                </div>
              ))}
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 156, height: 48, borderRadius: 8, background: colors.title,
              marginTop: 'auto', marginBottom: 30,
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`data:image/svg+xml;base64,${logoBase64}`} alt='송송문구' width={116} height={29} />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 900,
      height: 1200,
      fonts: [
        { name: 'Gmarket', data: font, weight: 500 },
        { name: 'YClover', data: titleFont, weight: 700 },
      ],
      headers: { 'Content-Disposition': `attachment; filename="songsong-fortune.png"; filename*=UTF-8''${filename}` },
    },
  );
}
