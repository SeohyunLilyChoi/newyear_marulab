export type OxAnswer = 'O' | 'X'

interface QuizBase {
  id: string
  /** 줄바꿈은 \n */
  question: string
  /** 정답 해설. **굵게**, \n 지원 */
  correctFeedback: string
  /** 오답 힌트 (정답을 직접 알려주지 않는 문구). **굵게**, \n 지원 */
  wrongFeedback: string
}

export interface ChoiceQuiz extends QuizBase {
  type: 'choice'
  choices: string[]
  /** choices 배열의 정답 인덱스 */
  answer: number
}

export interface OxQuiz extends QuizBase {
  type: 'ox'
  answer: OxAnswer
}

export type Quiz = ChoiceQuiz | OxQuiz

export interface QuizSet {
  /** 랜딩·완료 페이지 제목 (예: 연말정산 퀴즈) */
  title: string
  /** 랜딩 페이지 소개 문구. \n 지원 */
  description: string
  /** 진행률 옆 배지 문구 (예: 랜덤퀴즈). 없으면 배지 미표시 */
  badge?: string
  /** 마지막 문제를 맞혔을 때 버튼 문구 */
  finishLabel: string
  quizzes: Quiz[]
}

export interface QuizResult {
  total: number
  /** 다시 풀기 없이 한 번에 맞힌 문제 수 */
  firstTryCorrect: number
}
