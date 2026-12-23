'use client';

import { useState } from 'react';
import IljuResult from '@/components/IljuResult';
import IljuSelector from '@/components/IljuSelector';
import type { Ilju } from '@/domain/ilju/ilju.types';

export default function Home() {
  const [ilju, setIlju] = useState<Ilju>();

  return ilju
    ? <IljuResult ilju={ilju} onReset={() => setIlju(undefined)} />
    : <IljuSelector setIlju={setIlju} />;
}
