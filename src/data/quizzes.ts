import type { Quiz, QuizSet } from '../types/quiz'

// 1번: 사지선다 (직접 추가)
// 2~7번 출처: year_end_tax_quiz.xlsx (연말정산 OX 퀴즈 6문항)
// 8번: 사지선다 (직접 추가, 마루랩 연결 문항)
// 정답 화면 = 해설(correctFeedback), 오답 화면 = 답을 알려주지 않는 힌트(wrongFeedback)
function ox(id: string, question: string, answer: 'O' | 'X', explanation: string, hint: string): Quiz {
  return {
    id,
    type: 'ox',
    question,
    answer,
    correctFeedback: explanation,
    wrongFeedback: hint,
  }
}

const yearEndTaxQuizzes: Quiz[] = [
  {
    id: 'year-end-tax-1',
    type: 'choice',
    question: '다음 중 연말정산을 하는\n가장 주된 이유는?',
    choices: [
      '지난해의 소비 습관을 평가하기 위해',
      '미리 납부한 세금과 실제 내야 할 세금의 차이를 정산하기 위해',
      '다음 해의 월급을 결정하기 위해',
      '모든 근로자에게 세금 환급 혜택을 제공하기 위해',
    ],
    answer: 1,
    // TODO: 해설 문구 미제공 — 임시 문구
    correctFeedback:
      '연말정산은 매달 월급에서 **미리 낸 세금**과 **실제로 내야 할 세금**을 비교해 그 차이를 정산하는 과정이에요.',
    wrongFeedback: '연말정산은 월급을 받을 때마다 **미리 떼어 간 세금**과 관련 있어요.',
  },
  ox(
    'year-end-tax-2',
    '연말정산을 하면 무조건 돈을 돌려받는다.',
    'X',
    '이미 낸 세금과 실제 내야 할 세금을 비교하는 과정이므로, 세금을 덜 냈다면 **추가 납부**할 수도 있어요.',
    '미리 낸 세금이 **부족했다면** 어떻게 될지 생각해 보세요.',
  ),
  ox(
    'year-end-tax-3',
    '소득공제와 세액공제는 같은 의미다.',
    'X',
    '**소득공제**는 세금 계산의 기준이 되는 **소득**을 줄이고, **세액공제**는 계산된 **세금**에서 일정 금액을 빼줘요.',
    '두 공제는 **빼 주는 대상**이 달라요.',
  ),
  ox(
    'year-end-tax-4',
    '카드로 결제한 금액은 첫 결제부터 모두 소득공제 계산에 반영된다.',
    'X',
    '공제 대상 사용금액이 **총급여의 25%를 초과**해야 공제가 발생해요.',
    '카드 소득공제에는 **넘어야 하는 최소 사용금액**이 있어요.',
  ),
  ox(
    'year-end-tax-5',
    '현금으로 결제해도 현금영수증을 발급받으면 소득공제를 받을 수 있다.',
    'O',
    '공제 요건과 한도를 충족하면 **현금영수증 사용금액**도 소득공제 대상이에요.',
    '현금도 **증빙**만 있으면 사용금액으로 인정될 수 있어요.',
  ),
  ox(
    'year-end-tax-6',
    '연금저축이나 IRP에 납입하면 세액공제 혜택을 받을 수 있다.',
    'O',
    '연금저축은 **연간 600만 원**, IRP를 합하면 **연간 900만 원**까지 세액공제 대상이 되며, 소득 수준에 따라 **13.2~16.5%**(지방소득세 포함)의 공제율이 적용돼요.',
    '나라에서는 노후 준비 저축을 **세금 혜택**으로 장려해요.',
  ),
  ox(
    'year-end-tax-7',
    '월세도 연말정산에서 세액공제를 받을 수 있다.',
    'O',
    '**총급여 8,000만 원 이하**인 근로자가 주택 및 계약 관련 요건을 충족하면, 연간 월세 납부액 **1,000만 원 한도** 내에서 **15~17%**의 세액공제를 받을 수 있어요.',
    '근로자의 **주거비 부담**을 덜어 주는 공제도 있어요.',
  ),
  {
    id: 'year-end-tax-8',
    type: 'choice',
    question: '연말정산부터 투자까지,\n금융지식을 내 실력으로 만들려면?',
    choices: [
      '금융 용어를 최대한 많이 외우기',
      '마루랩에서 직접 실습하며 훈련하기',
      '전문가의 판단에 의존하기',
      '투자 강의만 반복적으로 보기',
    ],
    answer: 1,
    // 해설 문구 초안 (확정 문구 받으면 교체)
    correctFeedback:
      '금융지식은 **직접 해 보며 익힐 때** 내 실력이 돼요. 마루랩에서 **실전처럼 연습**하며 감각을 키워 보세요!',
    wrongFeedback: '아는 것과 **할 수 있는 것**은 달라요. 직접 해 보는 방법을 떠올려 보세요.',
  },
]

const title = '13월의 월급,\n연말정산 퀴즈'
const description = '마루랩에서 기본 개념 퀴즈 풀고 미리 준비해요!'

export const lessonQuizSet: QuizSet = {
  title,
  description,
  finishLabel: '결과 보기',
  quizzes: yearEndTaxQuizzes,
}

export const randomQuizSet: QuizSet = {
  title,
  description,
  badge: '랜덤퀴즈',
  finishLabel: '결과 보기',
  quizzes: yearEndTaxQuizzes,
}
