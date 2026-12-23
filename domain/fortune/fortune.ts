import fortuneImageJson from './fortune.image.json';
import type { Ilju } from '../ilju/ilju.types';
import type { FortuneKind } from './fortune.types';

export const FORTUNE_YEAR = 2027;
export const FORTUNE_SITE_ORIGIN = 'https://fortune.songsong.work';

// 오행을 목 → 화 → 토 → 금 → 수 순으로 두어 생·극 관계를 계산한다.
const elementByStem: Record<string, number> = {
  갑: 0, 을: 0, 병: 1, 정: 1, 무: 2, 기: 2, 경: 3, 신: 3, 임: 4, 계: 4,
};
const mainElementByBranch: Record<string, number> = {
  자: 4, 축: 2, 인: 0, 묘: 0, 진: 2, 사: 1, 오: 1, 미: 2, 신: 3, 유: 3, 술: 2, 해: 4,
};
const yearStemElement = elementByStem.정;
const yearBranchMainElement = mainElementByBranch.미;

// 일간을 기준으로 같은 오행, 내가 생하는 오행, 극하는 오행,
// 나를 극하는 오행, 생해 주는 오행을 서비스의 다섯 운으로 해석한다.
const fortuneByElementRelation: readonly FortuneKind[] = [
  '친구운', '애정운', '재물운', '직업운', '휴식운',
];

const fortuneByYearBranchRelation: Partial<Record<string, FortuneKind>> = {
  오: '애정운', // 오미 육합
  축: '휴식운', // 축미 충
  묘: '친구운', // 해묘미 삼합 계열
  해: '친구운',
};

const messageByFortune: Record<FortuneKind, string> = {
  직업운: '2027년에는 맡은 일을 정리하는 힘이 돋보여요.\n기대하는 결과를 먼저 맞춰 보면 역할이 또렷해져요.',
  재물운: '2027년에는 작은 선택이 살림에 힘을 보태요.\n자주 나가는 돈부터 살펴보면 여유가 생겨요.',
  친구운: '2027년에는 마음 맞는 사람과 자주 웃게 돼요.\n함께 하고 싶었던 일이 있다면 먼저 제안해 보세요.',
  애정운: '2027년에는 마음을 표현할 기회가 찾아와요.\n기억해 둔 상대의 이야기를 다시 꺼내 보세요.',
  휴식운: '2027년에는 잘 쉬는 날이 다음 걸음을 도와줘요.\n일정 사이에 내 속도를 되찾을 시간을 남겨 보세요.',
};

const closingByStem: Record<string, string> = {
  갑: '작게 시작해도 꾸준히 이어갈 수 있어요.',
  을: '익숙한 방식에 작은 변화를 줘 보세요.',
  병: '마음이 가는 일부터 하나 골라 보세요.',
  정: '조용히 챙겨 온 마음이 빛나는 때예요.',
  무: '하루에 하나씩만 해도 충분해요.',
  기: '내가 편안히 이어갈 수 있는 속도를 찾아보세요.',
  경: '선택지가 많을 땐 우선순위 하나를 정해 보세요.',
  신: '작은 차이를 알아차리는 감각을 믿어도 좋아요.',
  임: '일정에 여백을 두면 좋은 제안을 받아들일 수 있어요.',
  계: '지나치기 쉬운 일상의 변화도 눈여겨보세요.',
};

const closingByBranch: Record<string, string> = {
  자: '하루를 마칠 때 좋았던 순간을 하나 적어 보세요.',
  축: '미뤄도 괜찮은 약속부터 일정표에서 덜어 보세요.',
  인: '평소 궁금했던 곳에 가 보는 것도 좋아요.',
  묘: '가볍게 나눈 이야기가 다음 만남으로 이어져요.',
  진: '머릿속에 담아 둔 생각을 짧게 적어 보세요.',
  사: '하루 중 집중이 잘되는 시간을 아껴 써 보세요.',
  오: '함께하고 싶은 일이 있다면 날짜부터 잡아 보세요.',
  미: '오래 두고 하고 싶은 일을 한 가지 정해 보세요.',
  신: '한 번 시도해 보고 다음 방법을 정해도 좋아요.',
  유: '이미 잘하고 있는 습관을 하나 더 이어가 보세요.',
  술: '하루에 한 번은 지금까지 해낸 일을 돌아보세요.',
  해: '문득 떠오른 사람에게 가볍게 안부를 건네 보세요.',
};

function getFortuneForElement(dayElement: number, yearElement: number): FortuneKind {
  return fortuneByElementRelation[(yearElement - dayElement + 5) % 5];
}

export function getFortuneByIlju(ilju: Ilju): FortuneKind {
  const [stem, branch] = ilju;
  const dayElement = elementByStem[stem];
  const stemFortune = getFortuneForElement(dayElement, yearStemElement);
  const yearBranchFortune = getFortuneForElement(dayElement, yearBranchMainElement);
  const dayBranchFortune = getFortuneForElement(mainElementByBranch[branch], yearBranchMainElement);
  const branchRelationFortune = fortuneByYearBranchRelation[branch];

  // 일간과 세운 천간은 2점, 세운 지지 본기와 일간·일지의 관계는 각각 1점이다.
  // 지지의 합·충은 3점을 더한다. 동점이면 합·충, 천간 순으로 우선한다.
  const scores: Record<FortuneKind, number> = {
    직업운: 0, 재물운: 0, 친구운: 0, 애정운: 0, 휴식운: 0,
  };
  scores[stemFortune] += 2;
  scores[yearBranchFortune] += 1;
  scores[dayBranchFortune] += 1;
  if (branchRelationFortune) scores[branchRelationFortune] += 3;

  return fortuneByElementRelation.reduce(
    (best, fortune) => scores[fortune] > scores[best] ? fortune : best,
    branchRelationFortune ?? stemFortune,
  );
}

export function getFortunMsgByIlju(ilju: Ilju): string {
  const [stem, branch] = ilju;
  const fortune = getFortuneByIlju(ilju);
  return [messageByFortune[fortune], closingByBranch[branch], closingByStem[stem]].join('\n');
}

export function getFortuneImage(fortune: FortuneKind): string {
  return fortuneImageJson[fortune];
}

const fortuneColors: Record<FortuneKind, { title: string; accent: string }> = {
  직업운: { title: '#5b6954', accent: '#98bb7f' },
  재물운: { title: '#4e6465', accent: '#dbb574' },
  친구운: { title: '#583f3f', accent: '#7c5436' },
  애정운: { title: '#d861a0', accent: '#e5b8ce' },
  휴식운: { title: '#3377a9', accent: '#a7cc86' },
};

export function getFortuneColors(fortune: FortuneKind) {
  return fortuneColors[fortune];
}
