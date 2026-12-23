import IljuResult from '@/components/IljuResult';
import { ILJU_60 } from '@/domain/ilju/ilju.constants';
import type { Ilju } from '@/domain/ilju/ilju.types';
import { notFound } from 'next/navigation';

type Props = {
  params: Promise<{ ilju: string }>;
};

export default async function ResultPage({ params }: Props) {
  const { ilju: routeIlju } = await params;
  let ilju: Ilju;
  try {
    ilju = decodeURIComponent(routeIlju) as Ilju;
  } catch {
    notFound();
  }
  if (!ILJU_60.includes(ilju)) notFound();

  return <IljuResult ilju={ilju} />;
}
