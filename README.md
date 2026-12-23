This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## 인터넷 없이 운영하기

행사 전에 운영할 기기에서 `npm ci`와 `npm run build -- --webpack`를 실행합니다. 현장에서는 아래 명령을 실행하고 부스 기기에서 [운세 화면](http://127.0.0.1:3000)을 엽니다.

```bash
npm run start -- --hostname 127.0.0.1
```

13인치 iPad는 가로 방향으로 두고 키오스크로 사용합니다. 이때 준비한 컴퓨터에서 `npm run start -- --hostname 0.0.0.0`로 실행하고, 같은 로컬 Wi-Fi에 연결한 iPad의 Safari에서 `http://컴퓨터의-로컬-IP:3000`을 엽니다. 공유기의 외부 인터넷 연결은 필요하지 않습니다. 이 구성에서는 컴퓨터가 켜져 있어야 합니다.

결과 화면의 QR은 [공개 운세 사이트](https://fortune.songsong.work)의 일주별 점괘 주소를 담습니다. 부스 기기는 인터넷 없이 QR을 만들고, 손님은 모바일 데이터나 Wi-Fi로 점괘를 열어 **이미지 저장**을 눌러 빌드할 때 생성된 PNG를 받습니다. 현장 사용 전에 공개 사이트에도 같은 연도 버전을 배포하세요.

운세를 뽑으면 조회 시각, 일주, 방문 당일 만 나이 기준 연령대가 현재 브라우저에 저장됩니다. 생년월일 원본은 기록에 포함하지 않습니다. 같은 주소와 브라우저 프로필을 계속 사용하고, [통계 화면](http://127.0.0.1:3000/stats)의 **CSV 백업**으로 전체 기록을 파일에 보관하세요. 화면의 시각은 기기 현지 시각이며 CSV는 UTC를 사용합니다. 브라우저의 사이트 데이터를 지우면 저장된 기록도 지워집니다.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
