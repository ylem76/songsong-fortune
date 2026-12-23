import Image from 'next/image';

export default function SongsongLogo() {
  return (
    <Image
      className='mx-auto mt-6'
      src='/songsong-wordmark-cream.svg'
      alt='송송문구'
      width={120}
      height={30}
      unoptimized
    />
  );
}
